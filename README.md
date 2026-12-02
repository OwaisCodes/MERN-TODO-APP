# MERN Todo App

A full-stack task management application built with the MERN stack. Users can register, log in, organize personal and professional tasks, track progress, and manage tasks through a secure REST API.

## Features

### Authentication and security
- User registration and login
- Password hashing with bcrypt
- JWT-based authentication
- Protected API endpoints
- Token invalidation on logout using a MongoDB blacklist
- Automatic expiration of blacklisted tokens using a TTL index
- Rate limiting for general API requests and authentication attempts
- Security headers with Helmet
- Input validation with Zod

### Task management
- Create, read, update, and delete tasks
- Personal and Professional categories
- Mark tasks as completed or pending
- Delete all completed tasks
- Optional due dates
- Search tasks by title
- Filter by category and status
- Sort tasks by creation date, due date, title, or custom order
- Drag-and-drop ordering with saved positions
- User-specific task ownership

### Dashboard statistics
- Total tasks
- Completed tasks
- Pending tasks
- Overdue tasks
- Personal and Professional task counts


## Tech Stack

**Frontend**
- React 19
- Vite
- React Router
- Axios
- Framer Motion
- Lucide React
- dnd-kit
- CSS

**Backend**
- Node.js
- Express 5
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- Zod
- Helmet
- CORS
- express-rate-limit
- dotenv


## Project Structure

```text
mern-todo-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── db/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   ├── .gitignore
│   └── package.json
├── frontend/
│   └── ...
├── .gitignore
└── README.md
```

## Prerequisites

Install the following software on your computer:

- [Node.js (LTS)](https://nodejs.org/) — includes npm.
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) — runs the database locally.
- [MongoDB Compass](https://www.mongodb.com/try/download/compass) — graphical application for viewing and managing your local database.
- Git — to clone the repository.

> **Important:** MongoDB Community Server and MongoDB Compass are two different applications. The Community Server runs the database. Compass is only a graphical client used to connect to that database. The backend connects to MongoDB Community Server, not to Compass.

## MongoDB Installation and Setup

These instructions are for a local MongoDB installation on Windows.

### 1. Install MongoDB Community Server

1. Open the [MongoDB Community Server download page](https://www.mongodb.com/try/download/community).
2. Select the current stable release.
3. Select **Windows** as the platform and **MSI** as the package.
4. Download and run the installer.
5. Choose **Complete** installation.
6. In the Service Configuration step, keep **Install MongoD as a Service** enabled. This allows MongoDB to run as a Windows service.
7. Complete the installation.

If the installer offers to install MongoDB Compass as part of the setup, you can leave that option selected. Otherwise, install Compass separately using the link below.

### 2. Install MongoDB Compass

1. Open the [MongoDB Compass download page](https://www.mongodb.com/try/download/compass).
2. Select the Windows version and download the installer.
3. Run the installer and follow the setup prompts.
4. Open MongoDB Compass after installation.

### 3. Connect Compass to your local MongoDB server

1. Make sure the MongoDB service is running. If you installed MongoDB as a Windows service, it normally starts automatically.
2. Open MongoDB Compass.
3. In the connection screen, enter this connection string:

   ```text
   mongodb://127.0.0.1:27017
   ```

4. Click **Connect**.

If the connection fails, open Windows Services (`Win + R`, enter `services.msc`) and look for the MongoDB Server service. Start it if it is stopped, then try connecting again.

### 4. Create the application database and first collection in Compass

You can create the database and a first collection manually:

1. After connecting, click **Create Database**.
2. Enter `mern_todo_app` as the Database Name.
3. Enter `users` as the Collection Name.
4. Click **Create Database**.

Compass should now show the `mern_todo_app` database with a `users` collection.

> **Note:** You do not have to create the database or collections manually for the application. MongoDB creates them automatically when the backend first writes data. The steps above simply let you create and see the database in Compass before running the app. The application may also create additional collections (such as tasks and blacklisted tokens) when those records are first saved.

## Backend Setup

### 1. Clone the repository

```bash
git clone https://github.com/OwaisCodes/MERN-TODO-APP.git
cd mern-todo-app
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Configure environment variables

The only database configuration you need to change is the MongoDB connection value in the backend `.env` file.

1. Copy `backend/.env.example` and create a new file named `.env` inside the `backend` directory.
2. Open `backend/.env`.
3. Set `MONGODB_URI` to the local connection string shown below. If the example file already has this value, you can leave it unchanged.

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/mern_todo_app
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
BCRYPT_SALT_ROUNDS=12
```

Keep the other environment variables from `.env.example` and provide a unique, strong `JWT_SECRET` of at least 32 characters. Do not overwrite the entire `.env` file with only the MongoDB URI.

**Database connection format:**

```text
mongodb://127.0.0.1:27017/mern_todo_app
```

This tells the backend to connect to the MongoDB server running on your computer and use a database named `mern_todo_app`. No MongoDB Atlas account or cloud connection string is required.

### 4. Start MongoDB

Before starting the backend, make sure the MongoDB Community Server service is running. If Compass can connect using `mongodb://127.0.0.1:27017`, the local server is available.

### 5. Start the backend server

Development:

```bash
npm run dev
```

Production:

```bash
npm start
```

The backend runs at:

```text
http://localhost:5000
```

Health check:

```text
GET http://localhost:5000/api/health
```

## Frontend Setup

Open a new terminal in the project root directory and navigate to the frontend folder:

cd frontend

Install all required frontend dependencies:

npm install

If a .env.example file exists in the frontend folder, create a copy named .env and configure the required environment variables.

After installing dependencies, start the frontend development server:

npm run dev

Open the local URL shown in your terminal (usually http://localhost:5173) in your browser to access the application.

Important: Keep the backend and frontend servers running in two separate terminals. The backend must be running for the frontend to communicate with the API.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

Protected endpoints require a JWT access token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Log in | Public |
| GET | `/auth/me` | Get current user | Protected |
| POST | `/auth/logout` | Log out and invalidate token | Protected |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks` | Get tasks with optional filters |
| GET | `/tasks/stats` | Get task statistics |
| GET | `/tasks/:id` | Get one task |
| PUT | `/tasks/:id` | Update a task |
| PATCH | `/tasks/:id/toggle` | Toggle completion status |
| DELETE | `/tasks/:id` | Delete one task |
| DELETE | `/tasks/completed` | Delete all completed tasks |
| PATCH | `/tasks/reorder` | Save custom task order |

All task endpoints require authentication.

### Task filtering, searching, and sorting

The task listing endpoint supports query parameters:

```text
GET /api/tasks?category=Personal
GET /api/tasks?status=pending
GET /api/tasks?search=meeting
GET /api/tasks?sort=dueDate
GET /api/tasks?sort=title
GET /api/tasks?sort=order
GET /api/tasks?category=Professional&status=completed&sort=createdAt
```

Supported values:

| Parameter | Values |
|---|---|
| `category` | `Personal`, `Professional` |
| `status` | `completed`, `pending` |
| `search` | Task title search text |
| `sort` | `createdAt`, `dueDate`, `title`, `order` |

### Example: Create a task

**Request**

```http
POST /api/tasks
Authorization: Bearer YOUR_JWT_TOKEN
Content-Type: application/json
```

**Body**

```json
{
  "title": "Finish backend development",
  "category": "Professional",
  "dueDate": "2026-12-10T00:00:00.000Z"
}
```

### Example: Register a user

**Request**

```http
POST /api/auth/register
Content-Type: application/json
```

**Body**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "StrongPassword123!"
}
```

## API Response and Error Handling

The API returns JSON responses and uses appropriate HTTP status codes.

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Validation error or invalid request |
| 401 | Authentication required or invalid credentials |
| 403 | Forbidden |
| 404 | Resource or route not found |
| 409 | Conflict, such as an existing email |
| 429 | Too many requests |
| 500 | Internal server error |

## Database

This project uses the local MongoDB Community Server configured through `MONGODB_URI` in `backend/.env`.

MongoDB stores:

- **Users:** Account information and hashed passwords.
- **Tasks:** User-owned tasks, categories, due dates, completion status, and ordering.
- **Blacklisted Tokens:** Invalidated JWT token hashes and expiration timestamps.

Task queries are scoped to the authenticated user to prevent access to another user's tasks.

After starting the backend and registering a user or creating application data, refresh MongoDB Compass. The application database and its collections will be visible under the `mern_todo_app` database. MongoDB creates collections when the application first writes documents to them; you do not need to insert sample documents manually.

## Security Notes

- Passwords are hashed using bcrypt before storage.
- JWT authentication protects private endpoints.
- Logout invalidates the current token.
- Blacklisted tokens are checked by authentication middleware.
- MongoDB TTL indexes automatically remove expired blacklist records.
- Zod validates incoming request data.
- Helmet adds HTTP security headers.
- CORS restricts browser access to the configured frontend origin.
- Rate limiting helps protect API endpoints from excessive requests.
- Environment secrets are kept outside source control.

## Testing

Use Postman or another API client to test the endpoints.

Recommended test sequence:

1. Check the API health endpoint.
2. Register a user.
3. Try registering the same email again.
4. Log in and copy the JWT.
5. Retrieve the current user.
6. Create a task.
7. Retrieve all tasks.
8. Test category, status, search, and sorting filters.
9. Retrieve a task by ID.
10. Update a task.
11. Toggle task completion.
12. Retrieve dashboard statistics.
13. Reorder tasks.
14. Delete a task.
15. Delete all completed tasks.
16. Log out.
17. Try using the old token again; it should be rejected.
18. Try accessing protected endpoints without a token.
19. Test invalid input and rate limiting.
20. Verify that one user cannot access another user's tasks.

## Environment Variables

See `backend/.env.example` for the required configuration.