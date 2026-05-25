import "./AddEmployee.css";
import Sidebar from "../../components/Sidebar";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { createEmployee } from "../../api/employeeApi";
import {
  HiOutlineArrowLeft,
  HiOutlineChevronDown,
  HiOutlineCalendarDays,
  HiOutlineDocumentDuplicate,
} from "react-icons/hi2";

const defaultDepartments = [
  { label: "👔 Executive", value: "Executive", emoji: "👔" },
  { label: "💰 Finance", value: "Finance", emoji: "💰" },
  { label: "📣 Marketing", value: "Marketing", emoji: "📣" },
  { label: "💻 IT", value: "IT", emoji: "💻" },
  { label: "👥 Human Resources", value: "Human Resources", emoji: "👥" },
  { label: "🏭 Productions", value: "Productions", emoji: "🏭" },
  { label: "🔧 Maintenance", value: "Maintenance", emoji: "🔧" },
  { label: "🛒 Sales", value: "Sales", emoji: "🛒" },
  {
    label: "🔍 Inspection & Packaging",
    value: "Inspection & Packaging",
    emoji: "🔍",
  },
  { label: "📁 Other", value: "Other", emoji: "📁" },
];

function AddEmployee() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    emergencyContact: "",
    nationalId:"",
    department: "",
    customDepartment: "",
    position: "",
    employmentType: "Full-time",
    status: "Active",
    hireDate: "",
    annualSalary: "",
    currency: "BDT",

    bankName: "",
    branch: "",
    accountNumber: "",
    swiftCode: "",

    notes: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      if (name === "department" && value !== "Other") {
        return {
          ...prev,
          department: value,
          customDepartment: "",
        };
      }

      return {
        ...prev,
        [name]: value,
      };
    });
  };

  const getInitials = (firstName, lastName) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getDepartmentEmoji = (departmentValue) => {
    if (departmentValue === "Other") return "📁";

    const foundDepartment = defaultDepartments.find(
      (department) => department.value === departmentValue
    );

    return foundDepartment?.emoji || "📁";
  };

  const handleSubmit = async (e) => {

  e.preventDefault();

  let finalDepartment =
    formData.department;

  if (formData.department === "Other") {

    if (!formData.customDepartment.trim()) {

      alert(
        "Please enter other department name."
      );

      return;
    }

    finalDepartment =
      formData.customDepartment.trim();
  }

  if (
    !formData.firstName ||
    !formData.lastName ||
    !formData.email ||
    !finalDepartment ||
    !formData.position
  ) {

    alert(
      "Please fill in all required fields."
    );

    return;
  }

  try {

    const departmentEmoji =
      getDepartmentEmoji(
        formData.department
      );

    const employeeData = {

      initials: getInitials(
        formData.firstName,
        formData.lastName
      ),

      name:
        `${formData.firstName} ${formData.lastName}`,

      first_name:
        formData.firstName,

      last_name:
        formData.lastName,

      email:
        formData.email,

      phone:
        formData.phone,

      address:
        formData.address,

      emergency_contact:
        formData.emergencyContact,

      national_id:
        formData.nationalId,

      department:
        finalDepartment,

      department_emoji:
        departmentEmoji,

      role:
        formData.position,

      position:
        formData.position,

      employment_type:
        formData.employmentType,

      status:
        formData.status,

      hire_date:
        formData.hireDate,

      annual_salary:
        formData.annualSalary,

      currency:
        formData.currency,

      bank_name:
        formData.bankName,

      branch:
        formData.branch,

      account_number:
        formData.accountNumber,

      swift_code:
        formData.swiftCode,

      notes:
        formData.notes,
    };

    await createEmployee(
      employeeData
    );

    navigate("/employees");

  } catch (error) {

    console.log(error);

    alert(
      "Failed to add employee"
    );
  }
  };

  return (
    <div className="add-employee-page">
      <Sidebar />

      <main className="add-employee-main">
        <Link to="/employees" className="add-employee-back">
          <HiOutlineArrowLeft size={20} />
          <span>Back to Employees</span>
        </Link>

        <h1 className="add-employee-title">Add New Employee</h1>

        <form className="add-employee-form-wrap" onSubmit={handleSubmit}>
          <section className="form-card">
            <h2 className="form-card-title">Personal Information</h2>

            <div className="form-grid two-cols">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Phone</label>
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Address</label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group full-width">
                <label>Emergency Contact</label>
                <input
                  type="text"
                  name="emergencyContact"
                  placeholder="Name - Phone Number"
                  value={formData.emergencyContact}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group full-width">
                 <label>National Identification Number</label>
                <input
                   type="text"
                   name="nationalId"
                   placeholder="Enter ID number"
                   value={formData.nationalId}
                   onChange={handleChange}
                />
             </div>
            </div>
          </section>

          <section className="form-card">
            <h2 className="form-card-title">Employment Details</h2>

            <div className="form-grid two-cols">
              <div className="form-group">
                <label>Department *</label>
                <div className="select-wrap">
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="" disabled>
                      Select department
                    </option>

                    {defaultDepartments.map((department) => (
                      <option key={department.value} value={department.value}>
                        {department.label}
                      </option>
                    ))}
                  </select>

                  <HiOutlineChevronDown size={20} className="field-icon" />
                </div>
              </div>

              {formData.department === "Other" && (
                <div className="form-group">
                  <label>Other Department Name *</label>
                  <input
                    type="text"
                    name="customDepartment"
                    placeholder="Enter department name"
                    value={formData.customDepartment}
                    onChange={handleChange}
                  />
                </div>
              )}

              <div className="form-group">
                <label>Position *</label>
                <input
                  type="text"
                  name="position"
                  value={formData.position}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Employment Type</label>
                <div className="select-wrap">
                  <select
                    name="employmentType"
                    value={formData.employmentType}
                    onChange={handleChange}
                  >
                    <option>Full-time</option>
                    <option>Part-time</option>
                    <option>Contract</option>
                    <option>Intern</option>
                  </select>

                  <HiOutlineChevronDown size={20} className="field-icon" />
                </div>
              </div>

              <div className="form-group">
                <label>Status</label>
                <div className="select-wrap">
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option>Active</option>
                    <option>On Leave</option>
                    <option>Inactive</option>
                  </select>

                  <HiOutlineChevronDown size={20} className="field-icon" />
                </div>
              </div>

              <div className="form-group">
                <label>Hire Date</label>
                <div className="input-icon-wrap">
                  <input
                    type="date"
                    name="hireDate"
                    value={formData.hireDate}
                    onChange={handleChange}
                  />

                  <HiOutlineCalendarDays size={20} className="field-icon" />
                </div>
              </div>

              <div className="form-group">
                <label>Monthly Salary</label>
                <input
                  type="number"
                  name="annualSalary"
                  value={formData.annualSalary}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Currency</label>
                <input
                  type="text"
                  name="currency"
                  placeholder="Example: BDT, USD, EUR"
                  value={formData.currency}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          <section className="form-card">
            <h2 className="form-card-title">Bank Information</h2>

            <div className="form-grid two-cols">
              <div className="form-group">
                <label>Bank Name</label>
                <input
                  type="text"
                  name="bankName"
                  placeholder="Enter bank name"
                  value={formData.bankName}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Branch</label>
                <input
                  type="text"
                  name="branch"
                  placeholder="Enter branch name"
                  value={formData.branch}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>Account Number</label>
                <input
                  type="text"
                  name="accountNumber"
                  placeholder="Enter account number"
                  value={formData.accountNumber}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label>SWIFT / BIC Code</label>
                <input
                  type="text"
                  name="swiftCode"
                  placeholder="Enter SWIFT/BIC code"
                  value={formData.swiftCode}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          <section className="form-card">
            <h2 className="form-card-title">Additional Notes</h2>

            <div className="form-group">
              <textarea
                name="notes"
                placeholder="Any additional notes..."
                rows="5"
                value={formData.notes}
                onChange={handleChange}
              ></textarea>
            </div>
          </section>

          <div className="add-employee-actions">
            <button
              type="button"
              className="btn-cancel"
              onClick={() => navigate("/employees")}
            >
              Cancel
            </button>

            <button type="submit" className="btn-submit">
              <HiOutlineDocumentDuplicate size={18} />
              <span>Add Employee</span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default AddEmployee;