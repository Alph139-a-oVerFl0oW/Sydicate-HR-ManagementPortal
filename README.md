# Syndicate HR Portal

A web-based Human Resource Management System (HRMS) developed for **Premier Trade Syndicate**. The application provides a centralized platform for managing employee information and day-to-day HR operations.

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

The repository is organized into two main directories: `client/` for the frontend and `server/` for the backend.

```text
Syndicate-HR-Portal/
│
├── client/                         # React frontend
│   ├── public/                     # Public static files
│   ├── src/
│   │   ├── api/                    # API communication modules
│   │   ├── assets/                 # Images, icons, and other assets
│   │   ├── components/             # Reusable UI components
│   │   ├── context/                # React context and shared state
│   │   ├── pages/                  # Application pages and modules
│   │   ├── services/               # Application services
│   │   ├── utils/                  # Utility functions
│   │   ├── App.jsx                 # Main application component
│   │   ├── App.css                 # Application-level styles
│   │   ├── index.css               # Global styles
│   │   └── main.jsx                # Frontend entry point
│   │
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
│
├── server/                         # Node.js backend
│   ├── config/                     # Database configuration
│   │   ├── db.js
│   │   └── supabase.js
│   │
│   ├── controllers/                # Request handling and application logic
│   │   ├── attendanceController.js
│   │   ├── authController.js
│   │   ├── contactController.js
│   │   ├── dailyTaskController.js
│   │   ├── employeeController.js
│   │   ├── leaveController.js
│   │   ├── notificationController.js
│   │   ├── officeNoticeController.js
│   │   ├── officeSetupController.js
│   │   ├── projectController.js
│   │   ├── salesController.js
│   │   ├── userController.js
│   │   └── visitTrackingController.js
│   │
│   ├── middleware/                 # Request middleware
│   │   └── authMiddleware.js
│   │
│   ├── models/                     # Data models
│   │   └── User.js
│   │
│   ├── routes/                     # Backend API route definitions
│   │   ├── attendanceRoutes.js
│   │   ├── authRoutes.js
│   │   ├── contactRoutes.js
│   │   ├── dailyTaskRoutes.js
│   │   ├── employeeRoutes.js
│   │   ├── leaveRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── officeNoticeRoutes.js
│   │   ├── officeSetupRoutes.js
│   │   ├── profileRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── salesRoutes.js
│   │   ├── userRoutes.js
│   │   └── visitTrackingRoutes.js
│   │
│   ├── services/                   # Supporting application services
│   │   └── emailService.js
│   │
│   ├── utils/                      # Utility functions
│   │
│   ├── index.js                    # Backend entry point
│   ├── package.json
│   └── package-lock.json
│
└── README.md
```


## Application Architecture

The application uses a client-server architecture.

- **Frontend:** React provides the user interface and handles user interactions.
- **API Communication:** Axios is used by the frontend to send HTTP requests to the backend.
- **Backend:** Express.js receives API requests and processes them through the application's route and controller structure.
- **Authentication:** JWT is used for authentication.
- **Database:** Supabase provides the PostgreSQL database used for application data.
- **Email Service:** The backend includes an email service for email-related functionality.

The frontend and backend are maintained separately within the same Git repository.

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

Navigate to the backend directory:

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

Start the backend development server:

```bash
npm run dev
```

The backend will run locally on port `5001`, unless another port is configured.

### 3. Set Up the Frontend

Open another terminal and navigate to the frontend directory:

```bash
cd client
npm install
```

Create a `.env` file inside the `client/` directory:

```env
VITE_API_URL=http://localhost:5001/api
```

Start the frontend development server:

```bash
npm run dev
```

Vite will display the local frontend URL in the terminal.

The frontend and backend can now run locally in separate terminals.

## Environment Variables

The application uses environment variables to configure database connectivity, authentication, email functionality, and frontend-to-backend communication.

### Backend Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Local backend server port |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_KEY` | Supabase API key |
| `JWT_SECRET` | Secret used for JWT signing and verification |
| `EMAIL_USER` | Email account used by the email service |
| `EMAIL_PASS` | Email account password or application password |

### Frontend Environment Variables

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |

**Important:** Never commit `.env` files, database credentials, API keys, email passwords, or JWT secrets to the Git repository.

## Deployment

The application is deployed using the following services:

| Component | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Supabase PostgreSQL |

### Frontend Deployment

The React frontend is deployed on Vercel.

- Root directory: `client`
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`

The frontend uses the `VITE_API_URL` environment variable to communicate with the deployed backend.

### Backend Deployment

The Node.js backend is deployed on Render.

- Root directory: `server`
- Build command: `npm ci`
- Start command: `npm start`

The backend environment variables are configured through the Render service settings.

### Database

Supabase PostgreSQL is used as the application's database. Database connection settings are provided through backend environment variables.

## Development Workflow

The project uses Git and GitHub for version control and collaboration.

The development workflow follows a feature-based approach:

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

- New features and changes are developed on the `develop` branch.
- Changes are reviewed and merged into `main` through pull requests.
- The `main` branch is used for production deployments.
- GitHub Actions is used for automated CI checks.

## License

No license has been specified for this repository yet.
