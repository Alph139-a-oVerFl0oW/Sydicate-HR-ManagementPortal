import {
  useAuth,
}
from "../../context/AuthContext";

import AdminOfficeNotices
from "./AdminOfficeNotices";

import EmployeeOfficeNotices
from "./EmployeeOfficeNotices";

function OfficeNotices() {

  const {
    currentUser,
  } = useAuth();

  if (
    currentUser?.role ===
    "admin"
  ) {

    return (
      <AdminOfficeNotices />
    );
  }

  return (
    <EmployeeOfficeNotices />
  );
}

export default OfficeNotices;