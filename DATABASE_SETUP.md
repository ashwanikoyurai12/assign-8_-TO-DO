# Database Setup – TaskNest

## Requirements
- Node.js 20 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas database
- Postman or an editor with REST Client support

## Installation
1. Extract the project folder and open it in a terminal.
2. Run `npm install`.
3. Copy `.env.example` to a new file named `.env`.
4. Set `MONGODB_URI` to your local MongoDB connection string or Atlas connection string.

Example local value:

`MONGODB_URI=mongodb://127.0.0.1:27017/tasknest`

For Atlas, use the connection string provided by your own Atlas cluster. Do not commit `.env` or share database credentials.

## Run the API
Run `npm run dev` during development or `npm start` for normal startup. The API listens on port 5000 unless `PORT` is changed.

Check `GET http://localhost:5000/api/health`. A successful response confirms that the server is running. The console should also report a successful MongoDB connection.

## Test the endpoints
Open `api.http` in a REST Client extension or create requests in Postman. Run CREATE first, copy the returned `data.id`, and replace `REPLACE_WITH_TASK_ID` in the individual, update, and delete requests.

## Data persistence
Tasks are stored in the `tasks` collection in the `tasknest` database. The Mongoose schema automatically maintains `createdAt` and `updatedAt`.

## Troubleshooting
- If the connection fails, confirm that MongoDB is running and the URI is correct.
- For Atlas, confirm that your network is allowed and the database user has suitable permissions.
- If port 5000 is busy, change `PORT` in `.env`.
