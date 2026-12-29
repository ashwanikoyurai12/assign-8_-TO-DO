
const API = '/api/tasks';
const AUTH_API = '/api/auth';

const TOKEN_KEY = 'tasknest_token';
const USER_KEY = 'tasknest_user';

const state = {
  tasks: [],
  view: 'all',
  filter: 'all',
  editingId: null,
  token: localStorage.getItem(TOKEN_KEY),
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null')
};

const $ = selector => document.querySelector(selector);

const taskList = $('#taskList');
const dialog = $('#taskDialog');
const form = $('#taskForm');
const authDialog = $('#authDialog');
const authForm = $('#authForm');

const today = new Date();
today.setHours(0, 0, 0, 0);


// --------------------------------------
// DATE AND PAGE SETUP
// --------------------------------------

const viewInfo = {
  all: ['All Tasks', 'Keep everything organized in one place.'],
  today: ['Today', 'Focus on what needs your attention today.'],
  upcoming: ['Upcoming', 'A look at what is coming next.'],
  completed: ['Completed', 'All the tasks you have finished.'],
  overdue: ['Overdue', 'Tasks that are past their due date.']
};

$('#todayDate').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric'
}).format(new Date());


// --------------------------------------
// HELPER FUNCTIONS
// --------------------------------------

function dateOnly(value) {
  if (!value) return null;

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return null;

  d.setHours(0, 0, 0, 0);

  return d;
}

function formatDate(value) {
  const d = dateOnly(value);

  if (!d) return '';

  if (d.getTime() === today.getTime()) {
    return 'Today';
  }

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric'
  }).format(d);
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]);
}

function showNotice(message, isError = true) {
  const el = $('#notice');

  el.textContent = message;
  el.hidden = false;

  el.style.background = isError ? '#fff0f3' : '#edf8f1';
  el.style.color = isError ? '#a33e55' : '#34734b';
}

function hideNotice() {
  $('#notice').hidden = true;
}

function getTaskId(task) {
  return String(task.id || task._id);
}


// --------------------------------------
// API REQUEST FUNCTION
// --------------------------------------

async function request(url, options = {}) {

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  // Attach JWT token to authenticated requests.
  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      body.error ||
      body.message ||
      body.details?.title?.[0] ||
      'Something went wrong. Please try again.'
    );
  }

  return body;
}


// --------------------------------------
// AUTHENTICATION
// --------------------------------------

let authMode = 'login';

function updateProfile() {

  const loggedIn = !!state.token && !!state.user;

  $('#profileName').textContent = loggedIn
    ? state.user.name || state.user.email
    : 'Guest User';

  $('#profileStatus').textContent = loggedIn
    ? state.user.email || 'Logged in'
    : 'Not logged in';

  $('#profileAvatar').textContent = loggedIn
    ? (state.user.name || state.user.email || 'U')
        .charAt(0).toUpperCase()
    : 'G';

  $('#loginButton').hidden = loggedIn;
  $('#registerButton').hidden = loggedIn;
  $('#logoutButton').hidden = !loggedIn;
}


function openAuth(mode = 'login') {

  authMode = mode;

  $('#authError').hidden = true;
  $('#authError').textContent = '';

  $('#authDialogTitle').textContent =
    mode === 'login' ? 'Log in' : 'Create Account';

  $('#authDialogSubtitle').textContent =
    mode === 'login'
  ? 'Welcome back! Login to your account.'
  : 'Create an account to get started.';

  $('#authSubmitButton').textContent =
    mode === 'login' ? 'Login' : 'Register';

  $('#authSwitchMessage').textContent =
    mode === 'login'
      ? "Don't have an account?"
      : 'Already have an account?';

  $('#authSwitchButton').textContent =
    mode === 'login' ? 'Register' : 'Login';

  $('#nameFieldGroup').hidden = mode !== 'register';

  $('#authName').required = mode === 'register';

  $('#authPassword').autocomplete =
    mode === 'login' ? 'current-password' : 'new-password';

  if (!authDialog.open) {
    authDialog.showModal();
  }
}


// Login button
$('#loginButton').addEventListener('click', () => {
  openAuth('login');
});


// Register button
$('#registerButton').addEventListener('click', () => {
  openAuth('register');
});


// Switch between login and registration
$('#authSwitchButton').addEventListener('click', () => {

  const email = $('#authEmail').value;

  openAuth(authMode === 'login' ? 'register' : 'login');

  $('#authEmail').value = email;

});


// Close authentication dialog
$('#closeAuthDialog').addEventListener('click', () => {
  authDialog.close();
});

authDialog.addEventListener('click', e => {
  if (e.target === authDialog) {
    authDialog.close();
  }
});


// --------------------------------------
// LOGIN AND REGISTRATION SUBMISSION
// --------------------------------------

authForm.addEventListener('submit', async e => {

  e.preventDefault();

  const errorElement = $('#authError');
  const submitButton = $('#authSubmitButton');

  errorElement.hidden = true;
  errorElement.textContent = '';

  const email = $('#authEmail').value.trim();
  const password = $('#authPassword').value;

  const payload = {
    email,
    password
  };

  if (authMode === 'register') {

    payload.name = $('#authName').value.trim();

  }

  submitButton.disabled = true;

  submitButton.textContent =
    authMode === 'login' ? 'Logging in...' : 'Registering...';

  try {

    const result = await request(
      `${AUTH_API}/${authMode}`,
      {
        method: 'POST',
        body: JSON.stringify(payload)
      }
    );

    // Registration
    if (authMode === 'register') {

      // Support automatic login if the backend returns a token.
      if (result.token) {

        state.token = result.token;
        state.user = result.user || {
          name: payload.name,
          email: payload.email
        };

        localStorage.setItem(TOKEN_KEY, state.token);
        localStorage.setItem(USER_KEY, JSON.stringify(state.user));

        authDialog.close();

        updateProfile();
        await loadTasks();

        showNotice('Account created successfully!', false);

      } else {

        authMode = 'login';

        $('#authPassword').value = '';

        openAuth('login');

        $('#authEmail').value = email;

        showNotice(
          'Account created successfully! Please log in.',
          false
        );

      }

      return;
    }


    // Login
    if (!result.token) {
      throw new Error('Login response did not contain an authentication token.');
    }

    state.token = result.token;

    state.user = result.user || {
      name: email.split('@')[0],
      email
    };

    // Save authentication information.
    localStorage.setItem(TOKEN_KEY, state.token);

    localStorage.setItem(
      USER_KEY,
      JSON.stringify(state.user)
    );

    authDialog.close();

    authForm.reset();

    updateProfile();

    await loadTasks();

    showNotice(
      `Welcome back, ${state.user.name || 'User'}!`,
      false
    );

  } catch (error) {

    errorElement.textContent = error.message;
    errorElement.hidden = false;

  } finally {

    submitButton.disabled = false;

    submitButton.textContent =
      authMode === 'login' ? 'Login' : 'Register';

  }

});


// --------------------------------------
// LOGOUT
// --------------------------------------

function logout() {

  state.token = null;
  state.user = null;
  state.tasks = [];

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);

  updateProfile();

  render();

  showNotice('You have been logged out successfully.', false);

}

$('#logoutButton').addEventListener('click', () => {

  if (confirm('Are you sure you want to logout?')) {
    logout();
  }

});


// --------------------------------------
// LOAD TASKS
// --------------------------------------

async function loadTasks() {

  if (!state.token) {

    state.tasks = [];
    render();

    return;

  }

  taskList.innerHTML =
    '<div class="loading-state">Loading your tasks...</div>';

  try {

    const result = await request(API);

    state.tasks = result.data || [];

    render();

  } catch (error) {

    if (
      error.message.toLowerCase().includes('token') ||
      error.message.toLowerCase().includes('unauthorized') ||
      error.message.toLowerCase().includes('jwt')
    ) {

      logout();

      showNotice('Your session has expired. Please log in again.');

      return;

    }

    taskList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">!</div>
        <strong>Could not load tasks</strong>
        <p>${escapeHTML(error.message)}</p>
        <p>Check that your TaskNest server and MongoDB are running.</p>
      </div>`;

  }

}


// --------------------------------------
// TASK VIEW FILTERING
// --------------------------------------

function inView(task) {

  if (state.view === 'all') {
    return true;
  }

  if (state.view === 'completed') {
    return task.isCompleted;
  }

  const due = dateOnly(task.dueDate);

  if (state.view === 'today') {
    return !!due && due.getTime() === today.getTime();
  }

  if (state.view === 'upcoming') {
    return !!due && due > today;
  }

  if (state.view === 'overdue') {
    return !!due && due < today && !task.isCompleted;
  }

  return true;

}


// --------------------------------------
// RENDER TASKS
// --------------------------------------

function render() {

  const tasks = state.tasks;

  // Statistics
  $('#allCount').textContent = tasks.length;

  $('#pendingCount').textContent =
    tasks.filter(t => !t.isCompleted).length;

  $('#completedCount').textContent =
    tasks.filter(t => t.isCompleted).length;


  // Search
  const query = $('#searchInput').value.trim().toLowerCase();

  let visible = tasks.filter(t => inView(t));


  // Status filters
  if (state.filter === 'pending') {
    visible = visible.filter(t => !t.isCompleted);
  }

  if (state.filter === 'completed') {
    visible = visible.filter(t => t.isCompleted);
  }


  // Search filter
  if (query) {

    visible = visible.filter(t =>
      `${t.title} ${t.description || ''}`
        .toLowerCase()
        .includes(query)
    );

  }


  // Sorting
  const sort = $('#sortSelect').value;

  visible.sort((a, b) => {

    if (sort === 'alphabetical') {
      return a.title.localeCompare(b.title);
    }

    if (sort === 'dueDate') {

      return (
        (dateOnly(a.dueDate)?.getTime() ?? Infinity) -
        (dateOnly(b.dueDate)?.getTime() ?? Infinity)
      );

    }

    const aDate = new Date(a.createdAt || 0).getTime();
    const bDate = new Date(b.createdAt || 0).getTime();

    return sort === 'oldest'
      ? aDate - bDate
      : bDate - aDate;

  });


  // Display tasks
  taskList.innerHTML = visible.length

    ? visible.map(task => {

        const due = dateOnly(task.dueDate);

        const overdue = due && due < today && !task.isCompleted;

        const dueClass = overdue
          ? 'overdue'
          : due && due.getTime() === today.getTime()
            ? 'today'
            : '';

        const id = getTaskId(task);

        return `
          <article
            class="task-card ${task.isCompleted ? 'completed' : ''}"
            data-id="${escapeHTML(id)}"
          >

            <input
              class="task-check"
              type="checkbox"
              aria-label="Mark ${escapeHTML(task.title)} completed"
              ${task.isCompleted ? 'checked' : ''}
              data-action="toggle"
            />

            <div class="task-main">

              <h3 class="task-title">
                ${escapeHTML(task.title)}
              </h3>

              ${task.description
                ? `<p class="task-description">
                     ${escapeHTML(task.description)}
                   </p>`
                : ''}

              <div class="task-meta">

                ${due ? `
                  <span class="meta-item ${dueClass}">
                    <span>▦</span>
                    ${overdue ? 'Overdue · ' : ''}
                    ${escapeHTML(formatDate(task.dueDate))}
                  </span>
                ` : ''}

                <span class="meta-item">
                  <span>◷</span>
                  ${task.isCompleted ? 'Completed' : 'Pending'}
                </span>

              </div>

            </div>

            <div class="task-actions">

              <button
                class="icon-button"
                data-action="edit"
                title="Edit task"
                aria-label="Edit task"
              >
                ✎
              </button>

              <button
                class="icon-button"
                data-action="delete"
                title="Delete task"
                aria-label="Delete task"
              >
                ⌫
              </button>

            </div>

          </article>`;

      }).join('')

    : `
      <div class="empty-state">

        <div class="empty-icon">✧</div>

        <strong>
          ${query ? 'No matching tasks' : 'Nothing here yet'}
        </strong>

        <p>
          ${query
            ? 'Try another search term.'
            : state.token
              ? 'Add a task and it will appear here.'
              : 'Please log in to view and manage your tasks.'}
        </p>

      </div>`;


  // Page heading
  const [title, subtitle] = viewInfo[state.view];

  $('#pageTitle').textContent = title;

  $('#pageSubtitle').textContent = subtitle;


  // Navigation active state
  document.querySelectorAll('.nav-link').forEach(btn => {

    btn.classList.toggle(
      'active',
      btn.dataset.view === state.view
    );

  });


  // Status tabs active state
  document.querySelectorAll('.status-tab').forEach(btn => {

    btn.classList.toggle(
      'active',
      btn.dataset.status === state.filter
    );

  });

}


// --------------------------------------
// ADD AND EDIT TASK DIALOG
// --------------------------------------

function openDialog(task = null) {

  if (!state.token) {

    showNotice('Please log in before managing tasks.');

    openAuth('login');

    return;

  }

  state.editingId = task ? getTaskId(task) : null;

  form.reset();

  $('#formError').textContent = '';
  $('#formError').hidden = true;

  $('#dialogTitle').textContent =
    task ? 'Edit Task' : 'Add New Task';

  $('#saveTaskButton').textContent =
    task ? 'Save Changes' : 'Save Task';

  if (task) {

    $('#taskTitle').value = task.title || '';

    $('#taskDescription').value =
      task.description || '';

    $('#taskDueDate').value = task.dueDate
      ? new Date(task.dueDate).toISOString().slice(0, 10)
      : '';

  }

  dialog.showModal();

  $('#taskTitle').focus();

}


function closeDialog() {

  dialog.close();

  state.editingId = null;

}


// Dialog buttons
$('#addTaskButton').addEventListener('click', () => openDialog());

$('#mobileAdd').addEventListener('click', () => openDialog());

$('#closeDialog').addEventListener('click', closeDialog);

$('#cancelDialog').addEventListener('click', closeDialog);


dialog.addEventListener('click', e => {

  if (e.target === dialog) {
    closeDialog();
  }

});


// --------------------------------------
// SAVE AND UPDATE TASK
// --------------------------------------

form.addEventListener('submit', async e => {

  e.preventDefault();

  $('#formError').textContent = '';
  $('#formError').hidden = true;

  const payload = {

    title: $('#taskTitle').value.trim(),

    description: $('#taskDescription').value.trim()

  };

  if ($('#taskDueDate').value) {

    payload.dueDate = $('#taskDueDate').value;

  }

  const editing = state.editingId;

  $('#saveTaskButton').disabled = true;

  $('#saveTaskButton').textContent = 'Saving...';

  try {

    const result = await request(
      editing ? `${API}/${editing}` : API,
      {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(payload)
      }
    );

    if (editing) {

      state.tasks = state.tasks.map(t =>
        getTaskId(t) === editing ? result.data : t
      );

    } else {

      state.tasks.unshift(result.data);

    }

    closeDialog();

    hideNotice();

    render();

    showNotice(
      editing
        ? 'Task updated successfully.'
        : 'Task added successfully.',
      false
    );

  } catch (error) {

    $('#formError').textContent = error.message;
    $('#formError').hidden = false;

  } finally {

    $('#saveTaskButton').disabled = false;

    $('#saveTaskButton').textContent =
      editing ? 'Save Changes' : 'Save Task';

  }

});


// --------------------------------------
// MARK TASK AS COMPLETED
// --------------------------------------

taskList.addEventListener('change', async e => {

  if (e.target.dataset.action !== 'toggle') return;

  const checkbox = e.target;

  const card = checkbox.closest('[data-id]');

  if (!card) return;

  const id = card.dataset.id;

  const task = state.tasks.find(t => getTaskId(t) === id);

  if (!task) return;

  const previousStatus = task.isCompleted;

  const newStatus = checkbox.checked;

  checkbox.disabled = true;

  try {

    const result = await request(`${API}/${id}`, {

      method: 'PATCH',

      body: JSON.stringify({
        isCompleted: newStatus
      })

    });

    state.tasks = state.tasks.map(t =>
      getTaskId(t) === id ? result.data : t
    );

    render();

    hideNotice();

    showNotice(
      newStatus
        ? 'Task marked as completed!'
        : 'Task marked as pending.',
      false
    );

  } catch (error) {

    checkbox.checked = previousStatus;

    showNotice(`Could not update task: ${error.message}`);

  } finally {

    checkbox.disabled = false;

  }

});


// --------------------------------------
// EDIT AND DELETE TASK
// --------------------------------------

taskList.addEventListener('click', async e => {

  const button = e.target.closest('[data-action]');

  if (!button) return;

  const card = button.closest('[data-id]');

  if (!card) return;

  const id = card.dataset.id;

  const task = state.tasks.find(t => getTaskId(t) === id);

  if (!task) return;


  // Edit
  if (button.dataset.action === 'edit') {

    openDialog(task);

    return;

  }


  // Delete
  if (
    button.dataset.action === 'delete' &&
    confirm(`Delete "${task.title}"?`)
  ) {

    button.disabled = true;

    try {

      await request(`${API}/${id}`, {
        method: 'DELETE'
      });

      state.tasks = state.tasks.filter(
        t => getTaskId(t) !== id
      );

      render();

      showNotice('Task deleted successfully.', false);

    } catch (error) {

      button.disabled = false;

      showNotice(error.message);

    }

  }

});


// --------------------------------------
// NAVIGATION
// --------------------------------------

document.querySelectorAll('.nav-link').forEach(btn => {

  btn.addEventListener('click', () => {

    state.view = btn.dataset.view;

    state.filter = 'all';

    render();

  });

});


// --------------------------------------
// STATUS FILTERS
// --------------------------------------

document.querySelectorAll('.status-tab').forEach(btn => {

  btn.addEventListener('click', () => {

    state.filter = btn.dataset.status;

    render();

  });

});


// --------------------------------------
// SEARCH AND SORT
// --------------------------------------

$('#searchInput').addEventListener('input', render);

$('#sortSelect').addEventListener('change', render);


// --------------------------------------
// INITIALIZE APPLICATION
// --------------------------------------

updateProfile();

loadTasks();
