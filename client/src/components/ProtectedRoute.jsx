import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children }) {

  const {
    currentUser,
    loading,
  } = useAuth();

  /* WAIT UNTIL AUTH LOADS */

  if (loading) {

    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          fontSize: "20px",
        }}
      >
        Loading...
      </div>
    );
  }

  /* NOT LOGGED IN */

  if (!currentUser) {

    return <Navigate to="/login" />;
  }

  /* AUTHORIZED */

  return children;
}

export default ProtectedRoute;