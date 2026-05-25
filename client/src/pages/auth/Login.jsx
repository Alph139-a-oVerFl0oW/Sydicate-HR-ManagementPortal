import "./Login.css";

import { useState } from "react";

import {
  useNavigate,
} from "react-router-dom";

import { loginUser } from "../../api/authApi";

import { useAuth } from "../../context/AuthContext";

function Login() {

  const navigate =
    useNavigate();

  const {
    setCurrentUser,
  } = useAuth();

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    formData,
    setFormData,
  ] = useState({
    username: "",
    password: "",
  });

  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit =
    async (e) => {

      e.preventDefault();

      if (
        !formData.username ||
        !formData.password
      ) {

        alert(
          "Please fill all fields"
        );

        return;
      }

      try {

        setLoading(true);

        const data =
          await loginUser(
            formData
          );

        console.log(
          "LOGIN RESPONSE:",
          data
        );

        /* SAVE TOKEN */

        localStorage.setItem(
          "token",
          data.token
        );

        /* SAVE USER */

        localStorage.setItem(
          "user",
          JSON.stringify(
            data.user
          )
        );

        /* UPDATE AUTH STATE */

        setCurrentUser(
          data.user
        );

        /* REDIRECT */

        navigate(
          "/dashboard"
        );

      } catch (error) {

        console.log(error);

        alert(
          error?.response?.data ||
          "Login failed"
        );

      } finally {

        setLoading(false);
      }
    };

  return (

    <div className="login-page">

      <form
        className="login-box"
        onSubmit={handleSubmit}
      >

        <h1>
          Premier Trade
          Syndicate
        </h1>

        <p>
          Employee Management
          System
        </p>

        <input
          type="text"
          name="username"
          placeholder="Username"
          value={
            formData.username
          }
          onChange={
            handleChange
          }
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={
            formData.password
          }
          onChange={
            handleChange
          }
        />

        <button
          type="submit"
          disabled={loading}
        >

          {loading
            ? "Logging in..."
            : "Login"}

        </button>

      </form>

    </div>
  );
}

export default Login;