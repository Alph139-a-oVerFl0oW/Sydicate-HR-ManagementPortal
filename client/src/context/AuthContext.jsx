import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext =
  createContext();

export function AuthProvider({
  children,
}) {

  const [
    currentUser,
    setCurrentUser,
  ] = useState(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  /* LOAD USER ON APP START */

  useEffect(() => {

    try {

      const storedUser =
        localStorage.getItem(
          "user"
        );

      if (storedUser) {

        setCurrentUser(
          JSON.parse(storedUser)
        );
      }

    } catch (error) {

      console.log(
        "Auth load error:",
        error
      );
    }

    setLoading(false);

  }, []);

  /* LOGOUT */

  const logout = () => {

    localStorage.removeItem(
      "token"
    );

    localStorage.removeItem(
      "user"
    );

    setCurrentUser(null);
  };

  return (

    <AuthContext.Provider
      value={{

        currentUser,

        setCurrentUser,

        logout,

        loading,

      }}
    >

      {children}

    </AuthContext.Provider>
  );
}

export function useAuth() {

  return useContext(
    AuthContext
  );
}