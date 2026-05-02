import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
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
// <Route path="/employees/:id" element={<EmployeeDetails />} />
function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/employees/add" element={<AddEmployee />} />
        <Route path="/employees/:id" element={<EmployeeDetails />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/employees/edit/:id" element={<EditEmployee />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/self-attendance" element={<SelfAttendance />} />
        <Route path="/task-management" element={<TaskManagement />} />
        <Route path="/leave-requests" element={<LeaveRequests />} />
        <Route path="/office-notices" element={<OfficeNotices />} />
        <Route path="/daily-task-list" element={<DailyTaskList />} />
        <Route path="/monthly-tasks" element={<MonthlyTask />} />
        <Route path="/sales-calculator" element={<SalesCalculator />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;