# EduTask Manager - Frontend

The frontend for the EduTask Manager is a modern React application built with Vite. It provides a clean, responsive interface for school administrators to manage students and tasks.

## Features

- **JWT Authentication**: Secure login flow with persistent sessions.
- **Dynamic Dashboard**: Real-time overview of school metrics and recent activities.
- **Student Management**: Full CRUD operations for student records with search and filtering.
- **Task Assignment**: assign, track, and manage student tasks with automatic overdue detection.
- **Modern UI**: Custom CSS design system with smooth transitions and glassmorphism effects.

## Tech Stack

- **React 19**: Using the latest functional components and hooks.
- **Vite 5**: Fast development and building.
- **React Router 7**: Client-side routing for seamless navigation.
- **Axios**: Promised-based HTTP client for API communication.
- **React Hot Toast**: Beautiful notifications for user feedback.

## Setup

1. Copy `.env.example` to `.env`.
2. Ensure `VITE_API_URL` points to your backend.
3. Run `npm install`.
4. Run `npm run dev`.

## Build

To create a production build:

```bash
npm run build
```

### Build Verification
Local build passes in this environment layout. If you experience an `Error: spawn EPERM`, it signifies OS or antivirus restrictions blocking subprocess binaries in `node_modules`. Re-verify in the targeted deploy space.
