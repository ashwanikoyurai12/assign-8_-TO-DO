# 3–5 Minute Operational Walkthrough Plan

Record your own screen while running the application. Use your own database and demonstrate the real responses.

**0:00–0:30 – Introduction**
- Introduce TaskNest and explain its purpose.
- Briefly show the project structure and technologies.

**0:30–1:00 – Database and server**
- Show the `.env` variable names without revealing credentials.
- Start MongoDB and run `npm run dev`.
- Open `GET /api/health` and show the successful response.

**1:00–2:00 – Create and read**
- Send a valid `POST /api/tasks` request.
- Point out the `201 Created` response and generated task ID.
- Send `GET /api/tasks`.
- Send `GET /api/tasks?completed=false`.

**2:00–2:45 – Read one and update**
- Use the generated ID in `GET /api/tasks/:id`.
- Update the task with `PATCH` or `PUT`.
- Show the `200 OK` response and changed values.

**2:45–3:30 – Validation and missing records**
- Send a POST request without a title and show `400 Bad Request`.
- Request a non-existing ID and show `404 Not Found`.

**3:30–4:00 – Delete and persistence**
- Delete the created task and show `204 No Content`.
- Optionally restart the server and show that remaining database records persist.

**4:00–4:15 – Conclusion**
- Summarize the endpoints, validation, database persistence, and error handling.

Do not show passwords, database credentials, or private connection strings in the recording.
