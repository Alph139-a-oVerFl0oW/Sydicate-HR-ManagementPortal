import { Navigate } from "react-router-dom";

import { useAuth }
  from "../context/AuthContext";

function AdminRoute({
  children,
}) {

  const {
    currentUser,
    loading,
  } = useAuth();

  if (loading) {

    return <div>Loading...</div>;
  }

  if (!currentUser) {

    return (
      <Navigate to="/login" />
    );
  }

  if (
    currentUser.role !== "admin"
  ) {

    return (
      <Navigate to="/self-attendance" />
    );
  }

  return children;
}

export default AdminRoute;