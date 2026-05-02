import { useState, useContext } from "react";
import { AuthContext } from "../../context/AuthContext";
import API from "../../services/api";
import { useNavigate, Link } from "react-router-dom";

function Login() {

  const [role,setRole] = useState("employee");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");

  const { login } = useContext(AuthContext);

  const navigate = useNavigate();

  const handleLogin = async(e)=>{

    e.preventDefault();

    try{

      const res = await API.post("/auth/login",{
        email,
        password,
        role
      });

      login(res.data);

      navigate("/dashboard");

    }catch{

      alert("Login failed");

    }

  };

  return(

    <div className="flex h-screen">

      {/* LEFT LOGIN */}

      <div className="w-1/2 flex items-center justify-center bg-white">

        <div className="w-96">

          <h1 className="text-3xl font-bold text-center mb-6">
            HRMS
          </h1>

          {/* ROLE SWITCH */}

          <div className="flex justify-center mb-6">

            <button
              onClick={()=>setRole("admin")}
              className={`px-4 py-2 ${
                role==="admin" ? "border-b-2 border-blue-500" : ""
              }`}
            >
              Administrator
            </button>

            <button
              onClick={()=>setRole("employee")}
              className={`px-4 py-2 ${
                role==="employee" ? "border-b-2 border-blue-500" : ""
              }`}
            >
              Employee
            </button>

          </div>

          <form onSubmit={handleLogin} className="space-y-4">

            <input
              type="email"
              placeholder="Email Address"
              className="w-full border p-2 rounded"
              onChange={(e)=>setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              className="w-full border p-2 rounded"
              onChange={(e)=>setPassword(e.target.value)}
            />

            <button className="w-full bg-blue-600 text-white p-2 rounded">
              Sign In
            </button>

          </form>

          <p className="text-center mt-4">

            No account?

            <Link
              to="/register"
              className="text-blue-500 ml-1"
            >
              Register
            </Link>

          </p>

        </div>

      </div>

      {/* RIGHT SIDE */}

      <div className="w-1/2 bg-blue-100 flex items-center justify-center">

        <img
          src="/hr-illustration.png"
          className="w-2/3"
        />

      </div>

    </div>

  );

}

export default Login;