# TaskNest visual interface

The TaskNest web interface is included in the `public` folder and is served by the same Express server as the REST API. It uses the existing MongoDB-backed task endpoints.

## Run the program

1. Open this project folder in VS Code.
2. Open the VS Code terminal and run `npm install` (only needed once).
3. Make sure your `.env` file has the MongoDB connection string and `PORT=5001`.
4. Start MongoDB, then run `npm run dev`.
5. Open **http://localhost:5001** in Chrome.

Keep the terminal running while you use the website. Add, edit, complete, search, filter, sort, and delete tasks from the interface. Changes are saved through the REST API to MongoDB.

## Notes

This frontend matches the existing API fields: `title`, `description`, `isCompleted`, and `dueDate`. Features such as priority, recurring tasks, projects, and user accounts are not included because the current backend does not store or manage those fields.
