import { useState } from "react";
import API from "../../services/api";
import { useNavigate } from "react-router-dom";

function Register(){

  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [role,setRole]=useState("employee");

  const navigate = useNavigate();

  const handleRegister = async(e)=>{

    e.preventDefault();

    await API.post("/auth/register",{
      name,
      email,
      password,
      role
    });

    navigate("/");

  };

  return(

    <div className="flex items-center justify-center h-screen bg-gray-100">

      <div className="bg-white p-8 rounded shadow w-96">

        <h2 className="text-2xl font-bold mb-6 text-center">
          Register
        </h2>

        <form onSubmit={handleRegister} className="space-y-4">

          <input
            placeholder="Name"
            className="w-full border p-2 rounded"
            onChange={(e)=>setName(e.target.value)}
          />

          <input
            placeholder="Email"
            className="w-full border p-2 rounded"
            onChange={(e)=>setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            className="w-full border p-2 rounded"
            onChange={(e)=>setPassword(e.target.value)}
          />

          <select
            className="w-full border p-2 rounded"
            onChange={(e)=>setRole(e.target.value)}
          >

            <option value="employee">Employee</option>

            <option value="admin">Admin</option>

          </select>

          <button className="w-full bg-green-600 text-white p-2 rounded">
            Register
          </button>

        </form>

      </div>

    </div>

  );

}

export default Register;