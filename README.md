# Tasklane: Personal To-Do App

A multi-user task manager built for the GetFly Technologies internship assignment. Every user signs in to their own account and can only see and change their own tasks.

## Key features

- Register, log in and log out, with a separate account per user
- Create, view, edit and delete tasks
- Mark tasks complete or reopen them
- Each task has a title, description, priority (low, medium, high) and due date and time
- Overview views: Pending, Upcoming, Overdue, Completed and All, with live counts
- Search by title or description, filter by priority, sort by due date, priority or newest
- Profile page to update name, email and bio, and to change your password

## Technologies

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React.js (Vite), React Router                   |
| Backend  | Node.js, Express.js                             |
| Database | MongoDB with Mongoose                           |
| Auth     | JSON Web Tokens (JWT), passwords hashed with bcrypt |

## Project structure

```
tasklane/
├── backend/
│   ├── server.js              # Express app and startup
│   └── src/
│       ├── config/db.js       # MongoDB connection
│       ├── models/            # User and Task schemas
│       ├── middleware/        # JWT auth, async error wrapper
│       └── routes/            # auth, tasks, profile
└── frontend/
    └── src/
        ├── api.js             # fetch wrapper that attaches the JWT
        ├── AuthContext.jsx    # signed-in user state
        ├── components/        # Shell (sidebar), TaskItem, TaskForm
        └── pages/             # Auth, Dashboard, Profile
```

## How to run locally

### Prerequisites

- Node.js 18 or newer
- MongoDB running locally, or a free MongoDB Atlas connection string

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env     # on Windows: copy .env.example .env
# edit .env and set your own MONGO_URI and JWT_SECRET
npm run dev
```

The API starts on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. In development the Vite dev server proxies `/api` requests to the backend, so no frontend configuration is needed.

## Environment variables

**backend/.env**

| Variable         | Description                                             |
| ---------------- | ------------------------------------------------------- |
| `PORT`           | API port (default 5000)                                 |
| `MONGO_URI`      | MongoDB connection string                               |
| `JWT_SECRET`     | Long random string used to sign tokens                  |
| `JWT_EXPIRES_IN` | Token lifetime, for example `7d`                        |
| `CLIENT_URL`     | Allowed frontend origin(s) for CORS, comma separated    |

**frontend/.env** (optional)

| Variable       | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `VITE_API_URL` | Full API URL for production builds, for example `https://api.example.com/api` |

Only the `.env.example` files are committed. Never commit real secrets.

## API overview

| Method | Endpoint                    | Purpose                              |
| ------ | --------------------------- | ------------------------------------ |
| POST   | `/api/auth/register`        | Create an account                    |
| POST   | `/api/auth/login`           | Log in                               |
| GET    | `/api/auth/me`              | Current user                         |
| GET    | `/api/tasks`                | List own tasks (`status`, `priority`, `search`, `sort`) |
| GET    | `/api/tasks/stats`          | Counts for each overview             |
| POST   | `/api/tasks`                | Create a task                        |
| GET    | `/api/tasks/:id`            | Get one task                         |
| PUT    | `/api/tasks/:id`            | Edit a task                          |
| PATCH  | `/api/tasks/:id/complete`   | Mark complete or reopen              |
| DELETE | `/api/tasks/:id`            | Delete a task                        |
| GET/PUT| `/api/profile`              | View or update profile               |
| PUT    | `/api/profile/password`     | Change password                      |

## How accounts and private tasks work

- **Accounts:** passwords are hashed with bcrypt before storage. Login returns a signed JWT, which the frontend sends in the `Authorization: Bearer` header. Logging out removes the token.
- **Ownership:** every task document stores an `owner` field set from the verified token, never from the request body.
- **Backend enforcement:** every task route runs behind the `auth` middleware, and every query includes `{ owner: req.user.id }`. This covers listing, viewing, editing, completing, deleting, searching and the overview counts. A task that belongs to someone else returns `404 Task not found`, the same as a task that does not exist, so its existence is not revealed.
- There is no admin role, no sharing and no assigning tasks to other users.

### Checking privacy yourself

1. Register two users, A and B, and create a task as A.
2. Copy that task's `_id` and log in as B.
3. Call `GET`, `PUT`, `PATCH /complete` and `DELETE` on `/api/tasks/<A's id>` with B's token. Each returns 404.

## Screenshots

Add screenshots of the login page, dashboard and profile page here, for example:

```
[Register](screenshots/Register.png)

[Login](screenshots/Login.png)

[Dashboard](screenshots/dashboard.png)

[Profile](screenshots/Profile.png)
```
