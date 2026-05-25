import AdminSidebar
  from "./AdminSidebar";

import EmployeeSidebar
  from "./EmployeeSidebar";

import { useAuth }
  from "../context/AuthContext";

function Sidebar() {

  const {
    currentUser,
  } = useAuth();

  if (
    currentUser?.role === "admin"
  ) {

    return <AdminSidebar />;
  }

  return <EmployeeSidebar />;
}

export default Sidebar;