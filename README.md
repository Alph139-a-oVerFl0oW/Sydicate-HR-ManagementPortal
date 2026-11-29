# Syndicate HR Portal

A web-based Human Resource Management System (HRMS) developed for Company Premier Trade Syndicate. The application provides a centralized platform for managing employee information and day-to-day HR operations.

## Features

The application is organized into the following modules:

- **Dashboard** – Central overview of the application.
- **Employee Management** – Add, edit, view, and manage employee information.
- **Attendance Management** – Manage attendance records and employee attendance history.
- **Leave Management** – Handle employee leave requests and administrative reviews.
- **Department Management** – Manage organizational departments.
- **User Management** – Manage application users.
- **Task Tracking** – Manage daily and monthly tasks.
- **Visit Tracking** – Track employee visits.
- **Office Notices** – Publish and view office announcements.
- **Notifications** – Manage application notifications.
- **Office Setup** – Manage office-related settings.
- **Reports** – Access application reports.
- **Payroll** – Payroll-related functionality.
- **Sales Calculator** – Sales calculation functionality.
- **Contact List** – Access contact information.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | Supabase (PostgreSQL) |
| API Communication | Axios |
| Authentication | JSON Web Tokens (JWT) |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |

## Project Structure

The repository is organized into two main directories:

### Frontend Directory Structure

The `client/` directory contains the React frontend application.

```text
client/
│
├── public/
│
├── src/
│   ├── api/                    # API communication modules
│   ├── assets/                 # Static assets
│   ├── components/             # Reusable UI components
│   ├── context/                # React context
│   ├── pages/                  # Application modules
│   ├── services/               # Application services
│   ├── utils/                  # Utility functions
│   │
│   ├── App.jsx                 # Main application component
│   ├── App.css                 # Application styles
│   ├── index.css               # Global styles
│   └── main.jsx                # Frontend entry point
│
├── index.html
├── package.json
├── vercel.json
└── vite.config.js
```

### Backend Directory Structure

The `server/` directory contains the Node.js and Express.js backend application.

```text
server/
│
├── config/
│   ├── db.js
│   └── supabase.js
│
├── controllers/
│   ├── attendanceController.js
│   ├── authController.js
│   ├── contactController.js
│   ├── dailyTaskController.js
│   ├── employeeController.js
│   ├── leaveController.js
│   ├── notificationController.js
│   ├── officeNoticeController.js
│   ├── officeSetupController.js
│   ├── projectController.js
│   ├── salesController.js
│   ├── userController.js
│   └── visitTrackingController.js
│
├── middleware/
│   └── authMiddleware.js
│
├── models/
│   └── User.js
│
├── routes/
│   ├── attendanceRoutes.js
│   ├── authRoutes.js
│   ├── contactRoutes.js
│   ├── dailyTaskRoutes.js
│   ├── employeeRoutes.js
│   ├── leaveRoutes.js
│   ├── notificationRoutes.js
│   ├── officeNoticeRoutes.js
│   ├── officeSetupRoutes.js
│   ├── profileRoutes.js
│   ├── projectRoutes.js
│   ├── salesRoutes.js
│   ├── userRoutes.js
│   └── visitTrackingRoutes.js
│
├── services/
│   └── emailService.js
│
├── utils/
│
├── index.js
├── package.json
└── package-lock.json
```

### Frontend and Backend Organization

The frontend and backend are maintained in separate directories within the same repository.

**Frontend (`client/`):**
- `pages/` contains the application's pages and modules.
- `components/` contains reusable UI components.
- `api/` contains modules for backend API communication.
- `context/` manages shared React application state.
- `services/` contains application services.
- `utils/` contains reusable utility functions.

**Backend (`server/`):**
- `routes/` defines the API endpoints.
- `controllers/` handles incoming requests and application logic.
- `middleware/` contains request-processing middleware, including authentication.
- `config/` contains database configuration.
- `models/` contains application data models.
- `services/` contains supporting services, such as email functionality.
- `utils/` contains utility functions.
- `index.js` initializes the Express application and starts the backend server.

## Getting Started

### Prerequisites

- Node.js and npm
- A Supabase project
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Alph139-a-oVerFl0oW/Syndicate-HR-Portal.git

cd Syndicate-HR-Portal
```

### 2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server/` directory:

```env
PORT=5001
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_key
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email
EMAIL_PASS=your_email_password
```

Start the backend:

```bash
npm run dev
```

### 3. Set Up the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend:

```bash
npm run dev
```

The frontend and backend will now run locally.

## Deployment

The application uses the following deployment services:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** Supabase PostgreSQL

## Environment Variables

Environment variables are used to configure database connectivity, authentication, email functionality, and frontend-to-backend communication.

**Important:** Never commit `.env` files, database credentials, API keys, or JWT secrets to the Git repository.

## Development Workflow

The project uses Git for version control.

The development workflow follows:

```text
Feature Development
        |
        v
     develop
        |
        v
 Pull Request
        |
        v
      main
        |
        v
   Production
```

## License
This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
