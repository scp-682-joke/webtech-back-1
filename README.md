# Assignment 1 — Tasks REST API

A REST-style API built with native Node.js modules without external
dependencies or frameworks. The application supports CRUD operations,
request validation, filtering and persistent JSON file storage.

## Student Information

- Full name: Zhibek Slambek
- Group: SE-2530
- Last digit of student ID: 0
- Variant: 0 — Tasks

## Installation and Usage

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm start
```

To run the server in development mode with automatic restarts:

```bash
npm run dev
```

The server runs at `http://localhost:3000` by default.
A custom port can be configured using the PORT environment variable.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | / | API information |
| GET | /api/tasks | Retrieve all tasks |
| GET | /api/tasks/:id | Retrieve a task by ID |
| POST | /api/tasks | Create a task |
| PUT | /api/tasks/:id | Replace a task |
| PATCH | /api/tasks/:id | Partially update a task |
| DELETE | /api/tasks/:id | Delete a task |

## Curl Examples

Run the following commands in Bash or Git Bash.

```bash
BASE=http://localhost:3000

# API information
curl "$BASE/"

# Get all tasks
curl "$BASE/api/tasks"

# Create a task
curl -X POST "$BASE/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare assignment","status":"todo"}'
```

Replace the value of ID with the UUID returned by the POST request.

```bash
ID="YOUR_TASK_ID"

# Get task by ID
curl "$BASE/api/tasks/$ID"

# Replace a task
curl -X PUT "$BASE/api/tasks/$ID" \
  -H "Content-Type: application/json" \
  -d '{"title":"Prepare for defense","status":"in-progress"}'

# Partially update a task
curl -X PATCH "$BASE/api/tasks/$ID" \
  -H "Content-Type: application/json" \
  -d '{"status":"done"}'

# Filter tasks by status
curl "$BASE/api/tasks?status=done"

# Delete a task
curl -X DELETE "$BASE/api/tasks/$ID"
```

## Storage and Testing

Data is stored in `data/tasks.json` using asynchronous file
operations. A Promise-based queue serializes storage access
to prevent concurrent requests from overwriting changes.

The Postman collection is available in the `postman/` directory.
It includes CRUD operations, filtering and error-handling tests.
Start the server, import the collection and run it in order.

## AI Usage Statement

ChatGPT was used to clarify assignment requirements, plan the
project structure (how to start, how to separate functions between .js files), explain Node.js concepts,
generate sample data, generate Postman collection,
test API behavior and write the README.
