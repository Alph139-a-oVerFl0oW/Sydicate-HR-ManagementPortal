import { useAuth }
from "../../context/AuthContext";

import AdminLeaveRequests
from "./AdminLeaveRequests";

import EmployeeLeaveRequests
from "./EmployeeLeaveRequests";

function LeaveRequests() {

  const { currentUser } =
    useAuth();

  if (
    currentUser?.role === "admin"
  ) {

    return <AdminLeaveRequests />;
  }

  return <EmployeeLeaveRequests />;
}

export default LeaveRequests;