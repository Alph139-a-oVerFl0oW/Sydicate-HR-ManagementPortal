import "./EmployeeDetails.css";
import Sidebar from "../../components/Sidebar";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  HiOutlineArrowLeft,
  HiOutlinePencil,
  HiOutlineTrash,
} from "react-icons/hi2";

import { useEffect, useState } from "react";

import {
  getEmployee,
  deleteEmployee,
} from "../../api/employeeApi";


function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {

    const fetchEmployee = async () => {

    try {

      const data = await getEmployee(id);

      setEmployee(data);

    } catch (error) {

      console.log(error);

      setEmployee(null);

    } finally {

      setLoading(false);
    }
    };

    fetchEmployee();

  }, [id]);

  const handleDelete = async () => {

    const confirmed = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmed) return;

    try {

      await deleteEmployee(id);

      navigate("/employees");

    } catch (error) {

      console.log(error);

      alert("Failed to delete employee");
    }
  };

  const handleEdit = () => {
    navigate(`/employees/edit/${employee.id}`);
  };
  if (loading) {
    return (
      <div className="employee-details-page">
        <Sidebar />

        <main className="employee-details-main">
          <h2>Loading...</h2>
        </main>
      </div>
    );
  }
  if (!employee) {
    return (
      <div className="employee-details-page">
        <Sidebar />
        <main className="employee-details-main">
          <Link to="/employees" className="employee-details-back">
            <HiOutlineArrowLeft size={20} />
            <span>Back to Employees</span>
          </Link>

          <div className="employee-details-card">
            <h2>Employee not found</h2>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="employee-details-page">
      <Sidebar />

      <main className="employee-details-main">
        <Link to="/employees" className="employee-details-back">
          <HiOutlineArrowLeft size={20} />
          <span>Back to Employees</span>
        </Link>

        {/* PROFILE */}
        <section className="employee-profile-card">
          <div className="employee-profile-left">
                <div className="employee-avatar-large">

                  {employee.first_name?.charAt(0)}
                  {employee.last_name?.charAt(0)}

                </div>

            <div>
              <div className="employee-profile-title-row">
                <h1>{employee.name}</h1>

                <span className="employee-status-badge">
                  {employee.status}
                </span>

                <span className="employee-type-badge">
                  {employee.employmentType || "Full-time"}
                </span>
              </div>

              <p>
                {employee.role || employee.position} · {employee.department}
              </p>
            </div>
          </div>

          <div className="employee-profile-actions">
            <button className="employee-edit-btn" onClick={handleEdit}>
              <HiOutlinePencil size={22} />
              <span>Edit</span>
            </button>

            <button className="employee-delete-btn" onClick={handleDelete}>
              <HiOutlineTrash size={22} />
              <span>Delete</span>
            </button>
          </div>
        </section>

        {/* PERSONAL INFO */}
        <section className="employee-details-card">
          <h2>Personal Information</h2>

          <div className="employee-details-grid">
            <div>
              <h4>Email</h4>
              <p>{employee.email || "N/A"}</p>
            </div>

            <div>
              <h4>Phone</h4>
              <p>{employee.phone || "N/A"}</p>
            </div>

            <div>
              <h4>Address</h4>
              <p>{employee.address || "N/A"}</p>
            </div>

            <div>
              <h4>Emergency Contact</h4>
              <p>{employee.emergency_contact || "N/A"}</p>
            </div>

            <div>
              <h4>National Identification Number</h4>
              <p>{employee.national_id || "N/A"}</p>
            </div>
          </div>
        </section>

        {/* EMPLOYMENT */}
        <section className="employee-details-card">
          <h2>Employment Details</h2>

          <div className="employee-details-grid">
            <div>
              <h4>Department</h4>
              <p>{employee.department || "N/A"}</p>
            </div>

            <div>
              <h4>Position</h4>
              <p>{employee.role || employee.position || "N/A"}</p>
            </div>

            <div>
              <h4>Employment Type</h4>
              <p>{employee.employment_type || "N/A"}</p>
            </div>

            <div>
              <h4>Status</h4>
              <p>{employee.status || "N/A"}</p>
            </div>

            <div>
              <h4>Hire Date</h4>
              <p>{employee.hire_date || "N/A"}</p>
            </div>

            <div>
              <h4>Salary</h4>
                <p>
                  {employee.annual_salary
                    ? `${employee.annual_salary} ${employee.currency || ""}`
                    : "N/A"}
                </p>
            </div>
          </div>
        </section>

        {/* BANK INFO */}
        <section className="employee-details-card">
          <h2>Bank Information</h2>

          <div className="employee-details-grid">
            <div>
              <h4>Bank Name</h4>
              <p>{employee.bank_name || "N/A"}</p>
            </div>

            <div>
              <h4>Branch</h4>
              <p>{employee.branch || "N/A"}</p>
            </div>

            <div>
              <h4>Account Number</h4>
              <p>{employee.account_number || "N/A"}</p>
            </div>

            <div>
              <h4>SWIFT / BIC Code</h4>
              <p>{employee.swift_code || "N/A"}</p>
            </div>
          </div>
        </section>

        {/* NOTES (FIXED) */}
        <section className="employee-details-card">
          <h2>Additional Notes</h2>
          <div className="employee-notes">
            <p>{employee.notes ? employee.notes : "N/A"}</p>
          </div>
        </section>
      </main>
    </div>
  );
}

export default EmployeeDetails;