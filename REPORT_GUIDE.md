# Project Report Guide (5–6 pages including cover)

Use this as a content guide, then add your actual screenshots from your own running application. Replace all bracketed details.

## Cover Page
**TaskNest: Collaborative To-Do List REST API**  
[Student Name]  
[Institution]  
[Course and Section]  
[Instructor]  
[Submission Date]

## 1. Introduction
TaskNest is a RESTful application programming interface designed to manage task information through standard HTTP requests. The API allows clients to create tasks, retrieve all tasks, filter tasks by completion status, access an individual task, update existing records, and delete tasks. The system uses Node.js and Express for request handling and MongoDB for persistent data storage.

## 2. Implementation
The application follows a modular architecture that separates server configuration, database connectivity, task functionality, and shared middleware. The task module contains its own model, validation rules, service functions, controller functions, and route definitions. This separation makes the code easier to understand, test, and maintain.

MongoDB stores each task as a document. The Mongoose schema defines a required, trimmed title with a maximum length of 100 characters. Description is optional, completion status defaults to false, and the due date is optional. Mongoose timestamps automatically create and update the `createdAt` and `updatedAt` fields.

The API uses POST to create resources, GET to retrieve resources, PUT/PATCH to modify resources, and DELETE to remove resources. Successful creation returns HTTP 201, successful retrieval and updates return HTTP 200, invalid input returns HTTP 400, missing tasks return HTTP 404, and successful deletion returns HTTP 204. Zod validates request bodies before database operations. A centralized error handler returns a generic HTTP 500 response for unexpected failures without exposing stack traces.

## 3. Results and Testing
Testing should demonstrate each endpoint using Postman or the supplied `api.http` file. Include screenshots showing: (1) a successful task creation response, (2) the list of tasks, (3) a filtered task list, (4) retrieval by ID, (5) an update response, (6) deletion, and (7) invalid input and not-found responses. Describe the actual result shown in each screenshot. Do not claim a test passed unless you have run it.

## 4. Conclusion
TaskNest demonstrates the implementation of a modular REST API with persistent database storage, request validation, resource-based routing, and centralized error handling. The project meets the core task-management requirements and provides a collection of prepared API requests for repeatable testing. Further development could add user accounts, role-based access, and real-time collaboration features.

## References (APA 7)
Fielding, R. T. (2000). *Architectural styles and the design of network-based software architectures* [Doctoral dissertation, University of California, Irvine]. https://www.ics.uci.edu/~fielding/pubs/dissertation/top.htm

MongoDB, Inc. (n.d.). *Mongoose documentation*. https://mongoosejs.com/docs/

OpenJS Foundation. (n.d.). *Express: API reference*. https://expressjs.com/en/4x/api.html

**Citation reminders:** Cite Fielding (2000) when explaining REST architectural principles. Cite MongoDB, Inc. (n.d.) when discussing Mongoose schemas and persistence. Cite OpenJS Foundation (n.d.) when discussing Express routing and middleware. Check your instructor's source-date requirements before submission; the foundational REST dissertation is older than 2022, so replace it with a recent scholarly REST source if your course strictly requires sources published from 2022 onward.
