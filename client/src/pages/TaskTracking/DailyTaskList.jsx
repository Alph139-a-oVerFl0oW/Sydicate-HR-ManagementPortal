import { useAuth } from "../../context/AuthContext";
import AdminDailyTaskList from "./AdminDailyTaskList";
import EmployeeDailyTaskList from "./EmployeeDailyTaskList";

function DailyTaskList() {
  const { currentUser } = useAuth();

  if (currentUser?.role === "admin") {
    return <AdminDailyTaskList />;
  }

  return <EmployeeDailyTaskList />;
}

export default DailyTaskList;