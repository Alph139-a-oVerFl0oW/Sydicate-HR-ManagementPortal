import { useAuth } from "../../context/AuthContext";
import AdminDailyTaskList from "./AdminDailyTaskList";

function EmployeeDailyTaskList() {
  const { currentUser } = useAuth();

  return (
    <AdminDailyTaskList
      employeeOnly={true}
      employeeId={currentUser?.employee_id}
    />
  );
}

export default EmployeeDailyTaskList;