# EduTask Manager

EduTask Manager is a full stack MERN application built as a technical assignment for a Full Stack Developer role. It works as a school management mini system where an admin can manage students, assign tasks, track completion status, and monitor dashboard insights from a single interface.

The project demonstrates practical full stack development skills across authentication, REST API design, protected routes, MongoDB data modeling, and a responsive React frontend.

## Assignment Overview

This application was developed to fulfill the following assignment goals:

- Build a full stack MERN application
- Implement secure admin authentication using JWT
- Manage students with complete CRUD operations
- Assign tasks to students and update their completion status
- Display dashboard statistics and recent activity
- Use MongoDB for persistent storage
- Protect private frontend and backend routes

## Features Summary

### Authentication

- Admin login with JWT-based authentication
- Protected API routes using auth middleware
- Protected frontend routes using React Router
- Persistent login state using local storage
- Logout support

### Dashboard

- Total students count
- Total tasks count
- Completed tasks count
- Pending tasks count
- Recent students list
- Recent tasks list
- Overdue task indication

### Student Management

- Add new students
- Edit student details
- Delete students
- Search by student name or roll number
- Filter by class
- Filter by section
- Cascade delete student tasks when a student is removed

### Task Management

- Assign tasks to students
- Edit task details
- Delete tasks
- Mark task as completed or reset to pending
- Filter by student
- Filter by status
- Search by task title or description
- Overdue task detection based on due date

## Tech Stack

### Frontend

- React
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- React Hot Toast

### Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token
- bcryptjs
- CORS
- dotenv

## Architecture

### High-Level Flow

```text
Admin User
   |
   v
React + Vite Frontend
   |
   v
Axios Service Layer
   |
   v
Express.js REST API
   |
   +--> Auth Middleware verifies JWT
   |
   +--> Controllers handle business logic
   |
   v
Mongoose Models
   |
   v
MongoDB Database
```

### Application Layers

- `Frontend`: Handles routing, UI rendering, form workflows, and protected navigation.
- `Service Layer`: Centralizes API communication using Axios.
- `Backend API`: Exposes REST endpoints for auth, students, and tasks.
- `Middleware`: Verifies JWT tokens before allowing access to private resources.
- `Database Layer`: Stores admin, student, and task data in MongoDB via Mongoose models.

## Folder Structure

```text
EduTask Manager/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── studentController.js
│   │   └── taskController.js
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   │   ├── Student.js
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── studentRoutes.js
│   │   └── taskRoutes.js
│   ├── .env
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Navbar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── StudentsPage.jsx
│   │   │   └── TasksPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Screenshots

Add project screenshots to a `screenshots/` folder in the repository and update the paths below if needed.

```text
screenshots/
├── login-page.png
├── dashboard-page.png
├── students-page.png
└── tasks-page.png
```

### Suggested Screenshot Placeholders

```md
![Login Page](./screenshots/login-page.png)
![Dashboard Page](./screenshots/dashboard-page.png)
![Students Page](./screenshots/students-page.png)
![Tasks Page](./screenshots/tasks-page.png)
```

## Application Pages

### Login Page

- Admin authentication form
- JWT login flow
- Redirect to dashboard after successful login

### Dashboard Page

- Overview of student and task metrics
- Recent students
- Recent tasks
- Quick actions for navigation

### Students Page

- Add, edit, and delete student records
- Search and filter functionality
- Tabular student listing

### Tasks Page

- Assign tasks to students
- Update task status
- Edit and delete tasks
- Search and filtering support
- Overdue task highlighting

## API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Auth

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/auth/login` | Authenticate admin and return JWT token | Public |
| GET | `/auth/me` | Fetch currently logged-in admin | Private |

### Students

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/students` | Get all students | Private |
| POST | `/students` | Create a student | Private |
| PUT | `/students/:id` | Update a student | Private |
| DELETE | `/students/:id` | Delete a student and related tasks | Private |

Supported query parameters for `GET /students`:

- `search` for name or roll number search
- `class` for class-based filtering
- `section` for section-based filtering

Example:

```http
GET /api/students?search=ahmed&class=10&section=A
```

### Tasks

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/tasks` | Get all tasks | Private |
| POST | `/tasks` | Create a task | Private |
| PUT | `/tasks/:id` | Update a task or task status | Private |
| DELETE | `/tasks/:id` | Delete a task | Private |

Supported query parameters for `GET /tasks`:

- `search` for title or description search
- `studentId` to filter tasks for a specific student
- `status` to filter by `pending` or `completed`

Example:

```http
GET /api/tasks?status=pending&studentId=<student_id>
```

### Health Check

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/health` | Verify API availability | Public |

## Environment Variables

### Backend: `backend/.env`

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ADMIN_EMAIL=admin@edutask.com
ADMIN_PASSWORD=Admin@123
CLIENT_URL=http://localhost:5173
JWT_EXPIRES_IN=7d
```

### Frontend: `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

## Local Setup

### Prerequisites

- Node.js 18+ recommended
- npm
- MongoDB Atlas or local MongoDB instance

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd "EduTask Manager"
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Configure Backend Environment

Create `backend/.env` and add:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
ADMIN_EMAIL=admin@edutask.com
ADMIN_PASSWORD=Admin@123
CLIENT_URL=http://localhost:5173
JWT_EXPIRES_IN=7d
```

### 4. Start the Backend Server

```bash
npm run dev
```

The backend runs on:

```text
http://localhost:5000
```

### 5. Install Frontend Dependencies

Open a new terminal:

```bash
cd frontend
npm install
```

### 6. Configure Frontend Environment

Create `frontend/.env` and add:

```env
VITE_API_URL=http://localhost:5000/api
```

### 7. Start the Frontend

```bash
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Default Admin Credentials

The backend seeds a default admin account on first run if it does not already exist.

```text
Email: admin@edutask.com
Password: Admin@123
```

For production deployments, replace these defaults with secure credentials.

## Live Demo

Add deployed project links here when available:

- Frontend: `https://your-frontend-url`
- Backend API: `https://your-backend-url/api`

## Deployment Guide

### Backend Deployment

You can deploy the backend to platforms such as Render, Railway, or Cyclic.

#### Example: Render

1. Create a new Web Service.
2. Connect the GitHub repository.
3. Set the root directory to `backend`.
4. Set the build command to `npm install`.
5. Set the start command to `npm start`.
6. Add all backend environment variables in the dashboard.
7. Ensure MongoDB network access allows your deployed backend.

### Frontend Deployment

You can deploy the frontend to platforms such as Vercel or Netlify.

#### Example: Vercel

1. Import the GitHub repository.
2. Set the root directory to `frontend`.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Add `VITE_API_URL` pointing to the deployed backend API.
6. Redeploy after confirming environment variables.

## Security Notes

- JWT is required for all student and task routes
- Passwords are hashed before storage
- Protected routes are enforced in both frontend and backend
- Default admin credentials should be changed before public deployment

## Why This Project Matters

This assignment showcases:

- Full stack project structuring with clear separation of concerns
- Secure authentication and protected route handling
- Real-world CRUD workflows
- Search and filter UX patterns
- RESTful API design with MongoDB integration
- Deployment readiness for recruiter review

## Future Improvements

- Role-based access control for multiple admin users
- Pagination for large student and task datasets
- File attachments for assignments
- Email reminders for overdue tasks
- Analytics charts on the dashboard
- Automated test coverage

## License

This project was created as a technical assignment and may be adapted for learning and portfolio use.
