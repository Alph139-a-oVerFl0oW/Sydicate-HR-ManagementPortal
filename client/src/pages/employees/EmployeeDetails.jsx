import "./EmployeeDetails.css";
import Sidebar from "../../components/Sidebar";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  HiOutlineArrowLeft,
  HiOutlinePencil,
  HiOutlineTrash,
} from "react-icons/hi2";

function EmployeeDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const employees = JSON.parse(localStorage.getItem("employees")) || [];

  const employee = employees.find(
    (emp) => String(emp.id || emp._id) === String(id)
  );

  const handleDelete = () => {
    const confirmed = window.confirm("Are you sure you want to delete this employee?");
    if (!confirmed) return;

    const updatedEmployees = employees.filter(
      (emp) => String(emp.id || emp._id) !== String(id)
    );

    localStorage.setItem("employees", JSON.stringify(updatedEmployees));
    navigate("/employees");
  };

  const handleEdit = () => {
    navigate(`/employees/edit/${id}`);
  };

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
            <div className="employee-avatar-large">{employee.initials}</div>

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
              <p>{employee.emergencyContact || "N/A"}</p>
            </div>

            <div>
              <h4>National Identification Number</h4>
              <p>{employee.nationalId || "N/A"}</p>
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
              <p>{employee.employmentType || "N/A"}</p>
            </div>

            <div>
              <h4>Status</h4>
              <p>{employee.status || "N/A"}</p>
            </div>

            <div>
              <h4>Hire Date</h4>
              <p>{employee.hireDate || "N/A"}</p>
            </div>

            <div>
              <h4>Salary</h4>
              <p>
                {employee.annualSalary
                  ? `${employee.annualSalary} ${employee.currency || ""}`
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
              <p>{employee.bankName || "N/A"}</p>
            </div>

            <div>
              <h4>Branch</h4>
              <p>{employee.branch || "N/A"}</p>
            </div>

            <div>
              <h4>Account Number</h4>
              <p>{employee.accountNumber || "N/A"}</p>
            </div>

            <div>
              <h4>SWIFT / BIC Code</h4>
              <p>{employee.swiftCode || "N/A"}</p>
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