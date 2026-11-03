import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import AdminRoute
  from "./components/AdminRoute";
import Dashboard from "./pages/dashboard/Dashboard";
import Employees from "./pages/employees/Employees";
import AddEmployee from "./pages/employees/AddEmployee";
import Departments from "./pages/department/Departments";
import EmployeeDetails from "./pages/employees/EmployeeDetails";
import EditEmployee from "./pages/employees/EditEmployee";
import Attendance from "./pages/attendance/Attendance";
import SelfAttendance from "./pages/attendance/SelfAttendance";
import TaskManagement from "./pages/TaskTracking/TaskManagement";
import LeaveRequests from "./pages/leaveRequest/LeaveRequests";
import OfficeNotices from "./pages/officeNotices/OfficeNotices";
import DailyTaskList from "./pages/TaskTracking/DailyTaskList";
import MonthlyTask from "./pages/TaskTracking/MonthlyTask";
import SalesCalculator from "./pages/finance/SalesCalculator";
import ContactList from "./pages/ContactList/ContactList";
import Notifications from "./pages/notifications/Notifications";
import UserManagement from "./pages/userManagement/UserManagement";
import OfficeSetup from "./pages/officeSetup/OfficeSetup";
import Login from "./pages/auth/Login";
import EmployeeAttendanceHistory from "./pages/attendance/EmployeeAttendanceHistory";
import AdminVisitTracking from "./pages/visitTracking/AdminVisitTracking";
import EmployeeVisitTracking from "./pages/visitTracking/EmployeeVisitTracking";
import "leaflet/dist/leaflet.css";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        

        <Route
          path="/login"
          element={<Login />}
        />

        

        <Route
          path="/"
          element={<Navigate to="/dashboard" />}
        />

        

        <Route
          path="/dashboard"
          element={
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          }
        />

        

        <Route
          path="/employees"
          element={
            <AdminRoute>
              <Employees />
            </AdminRoute>
          }
        />

        <Route
          path="/employees/add"
          element={
            <AdminRoute>
              <AddEmployee />
            </AdminRoute>
          }
        />

        <Route
          path="/employees/:id"
          element={
            <AdminRoute>
              <EmployeeDetails />
            </AdminRoute>
          }
        />

        <Route
          path="/employees/edit/:id"
          element={
            <AdminRoute>
              <EditEmployee />
            </AdminRoute>
          }
        />

        

        <Route
          path="/departments"
          element={
            <AdminRoute>
              <Departments />
            </AdminRoute>
          }
        />

        

        <Route
          path="/attendance"
          element={
            <AdminRoute>
              <Attendance />
            </AdminRoute>
          }
        />
        <Route
          path="/attendance-history"
          element={<EmployeeAttendanceHistory />}
        />
        <Route
          path="/self-attendance"
          element={
            <ProtectedRoute>
              <SelfAttendance />
            </ProtectedRoute>
          }
        />

        

        <Route
          path="/task-management"
          element={
            <ProtectedRoute>
              <TaskManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/daily-task-list"
          element={
            <ProtectedRoute>
              <DailyTaskList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/monthly-tasks"
          element={
            <ProtectedRoute>
              <MonthlyTask />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user-management"
          element={
            <AdminRoute>
              <UserManagement />
            </AdminRoute>
          }
        />
        <Route
          path="/visit-tracking"
          element={
            <AdminRoute>
              <AdminVisitTracking />
            </AdminRoute>
          }
        />

        <Route
          path="/employee-visit-tracking"
          element={<EmployeeVisitTracking />}
        />
        <Route
          path="/leave-requests"
          element={
            <ProtectedRoute>
              <LeaveRequests />
            </ProtectedRoute>
          }
        />

        

        <Route
          path="/office-notices"
          element={
            <ProtectedRoute>
              <OfficeNotices />
            </ProtectedRoute>
          }
        />

        

        <Route
          path="/sales-calculator"
          element={
            <AdminRoute>
              <SalesCalculator />
            </AdminRoute>
          }
        />

        

        <Route
          path="/contact-list"
          element={
            <ProtectedRoute>
              <ContactList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/office-setup"
          element={
            <AdminRoute>
              <OfficeSetup />
            </AdminRoute>
          }
        />

        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <Notifications />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;