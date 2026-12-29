# TaskNest – Collaborative To-Do List REST API

TaskNest is a backend REST API for creating, viewing, updating, filtering, and deleting shared task records. It uses Express, MongoDB, Mongoose, and Zod request validation.

## Technology
- Node.js with ES modules
- Express.js
- MongoDB and Mongoose
- Zod validation
- Helmet and CORS middleware

## Start locally
```bash
npm install
cp .env.example .env
# Edit .env and set MONGODB_URI
npm run dev
```
The default API address is `http://localhost:5000`.

## Project layout
```text
tasknest-api/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── database/
│   │   └── connect.js
│   ├── modules/
│   │   └── tasks/
│   │       ├── task.model.js
│   │       ├── task.validation.js
│   │       ├── task.service.js
│   │       ├── task.controller.js
│   │       └── task.routes.js
│   └── shared/
│       └── middleware/
│           ├── error-handler.js
│           └── not-found.js
├── api.http
├── DATABASE_SETUP.md
└── .env.example
```

## API routes

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/api/tasks` | Create a task | 201 |
| GET | `/api/tasks` | List tasks | 200 |
| GET | `/api/tasks?completed=true` | Filter completed tasks | 200 |
| GET | `/api/tasks/:id` | Retrieve one task | 200 |
| PUT/PATCH | `/api/tasks/:id` | Update a task | 200 |
| DELETE | `/api/tasks/:id` | Delete a task | 204 |

### Task fields
- `title`: required string, trimmed, maximum 100 characters
- `description`: optional string
- `isCompleted`: boolean, defaults to `false`
- `dueDate`: optional date or `null`
- `createdAt` and `updatedAt`: generated automatically

### Example create request
```json
{
  "title": "Plan team meeting",
  "description": "Collect agenda items",
  "isCompleted": false,
  "dueDate": "2027-01-15"
}
```

### Error responses
Invalid input returns `400`; a missing task returns `404`; unexpected server errors return a generic `500` message. The API does not expose stack traces in client responses.

## Testing
Use the requests in `api.http`. Create a task first and copy its `id` into the `@taskId` variable before testing individual, update, and delete routes.

See [DATABASE_SETUP.md](DATABASE_SETUP.md) for database configuration.
