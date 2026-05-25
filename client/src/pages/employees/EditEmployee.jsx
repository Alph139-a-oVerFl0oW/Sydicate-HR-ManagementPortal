import "./EditEmployee.css";
import Sidebar from "../../components/Sidebar";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import {
  getEmployee,
  updateEmployee,
} from "../../api/employeeApi";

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

function EditEmployee() {
  const { id } = useParams();

  const navigate = useNavigate();

  const [formData, setFormData] = useState(null);

  useEffect(() => {

    const fetchEmployee = async () => {

      try {

        const employee = await getEmployee(id);

        const employeeData =
          employee.employee || employee;

        const isDefaultDepartment =
          defaultDepartments.some(
            (department) =>
              department.value ===
              employeeData.department
          );

        setFormData({
          ...employeeData,

          firstName:
            employeeData.first_name || "",

          lastName:
            employeeData.last_name || "",

          email:
            employeeData.email || "",

          phone:
            employeeData.phone || "",

          address:
            employeeData.address || "",

          branch:
            employeeData.branch || "",

          currency:
            employeeData.currency || "",

          status:
            employeeData.status || "Active",

          department:
            isDefaultDepartment
              ? employeeData.department
              : "Other",

          customDepartment:
            isDefaultDepartment
              ? ""
              : employeeData.department || "",

          position:
            employeeData.position ||
            employeeData.role ||
            "",

          employmentType:
            employeeData.employment_type ||
            "Full-time",

          hireDate:
            employeeData.hire_date || "",

          annualSalary:
            employeeData.annual_salary || "",

          nationalId:
            employeeData.national_id || "",

          bankName:
            employeeData.bank_name || "",

          accountNumber:
            employeeData.account_number || "",

          swiftCode:
            employeeData.swift_code || "",

          emergencyContact:
            employeeData.emergency_contact || "",

          notes:
            employeeData.notes || "",
        });

      } catch (error) {

        console.error(error);
      }
    };

    fetchEmployee();

  }, [id]);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setFormData((prev) => {

      if (
        name === "department" &&
        value !== "Other"
      ) {

        return {
          ...prev,
          department: value,
          customDepartment: "",
        };
      }

      return {
        ...prev,
        [name]: value,
        role:
          name === "position"
            ? value
            : prev.role,
      };
    });
  };

  const getDepartmentEmoji = (
    departmentValue
  ) => {

    if (departmentValue === "Other")
      return "📁";

    const foundDepartment =
      defaultDepartments.find(
        (department) =>
          department.value ===
          departmentValue
      );

    return (
      foundDepartment?.emoji || "📁"
    );
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    let finalDepartment =
      formData.department;

    if (
      formData.department === "Other"
    ) {

      if (
        !formData.customDepartment.trim()
      ) {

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

    const departmentEmoji =
      getDepartmentEmoji(
        formData.department
      );

    try {

      const updatedEmployee = {

        first_name:
          formData.firstName,

        last_name:
          formData.lastName,

        name:
          `${formData.firstName} ${formData.lastName}`,

        initials:
          `${formData.firstName?.charAt(0) || ""}${
            formData.lastName?.charAt(0) || ""
          }`.toUpperCase(),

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

      await updateEmployee(
        id,
        updatedEmployee
      );

      navigate(
        `/employees/${id}`
      );

    } catch (error) {

      console.error(error);

      alert(
        "Failed to update employee"
      );
    }
  };

  if (!formData) {

    return (
      <div className="edit-employee-page">
        <Sidebar />

        <main className="edit-employee-main">
          <h2>
            Employee not found
          </h2>
        </main>
      </div>
    );
  }

  return (
    <div className="edit-employee-page">
      <Sidebar />

      <main className="edit-employee-main">

        <Link
          to={`/employees/${id}`}
          className="edit-employee-back"
        >
          <HiOutlineArrowLeft size={20} />

          <span>
            Back to Employee Details
          </span>
        </Link>

        <h1 className="edit-employee-title">
          Edit Employee
        </h1>

        <form
          className="edit-employee-form-wrap"
          onSubmit={handleSubmit}
        >

          {/* PERSONAL */}

          <section className="edit-form-card">

            <h2 className="edit-form-card-title">
              Personal Information
            </h2>

            <div className="edit-form-grid two-cols">

              <div className="edit-form-group">
                <label>
                  First Name *
                </label>

                <input
                  name="firstName"
                  value={formData.firstName || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>
                  Last Name *
                </label>

                <input
                  name="lastName"
                  value={formData.lastName || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>Email *</label>

                <input
                  type="email"
                  name="email"
                  value={formData.email || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>Phone</label>

                <input
                  name="phone"
                  value={formData.phone || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group full-width">
                <label>Address</label>

                <input
                  name="address"
                  value={formData.address || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group full-width">
                <label>
                  Emergency Contact
                </label>

                <input
                  name="emergencyContact"
                  value={formData.emergencyContact || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group full-width">
                <label>
                  National Identification Number
                </label>

                <input
                  name="nationalId"
                  value={formData.nationalId || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* EMPLOYMENT */}

          <section className="edit-form-card">

            <h2 className="edit-form-card-title">
              Employment Details
            </h2>

            <div className="edit-form-grid two-cols">

              <div className="edit-form-group">
                <label>
                  Department *
                </label>

                <div className="edit-select-wrap">

                  <select
                    name="department"
                    value={formData.department || ""}
                    onChange={handleChange}
                  >

                    <option
                      value=""
                      disabled
                    >
                      Select department
                    </option>

                    {defaultDepartments.map(
                      (department) => (
                        <option
                          key={department.value}
                          value={department.value}
                        >
                          {department.label}
                        </option>
                      )
                    )}
                  </select>

                  <HiOutlineChevronDown
                    size={20}
                    className="edit-field-icon"
                  />
                </div>
              </div>

              {formData.department === "Other" && (

                <div className="edit-form-group">

                  <label>
                    Other Department Name *
                  </label>

                  <input
                    name="customDepartment"
                    value={formData.customDepartment || ""}
                    onChange={handleChange}
                    placeholder="Enter department name"
                  />
                </div>
              )}

              <div className="edit-form-group">
                <label>
                  Position *
                </label>

                <input
                  name="position"
                  value={formData.position || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">

                <label>
                  Employment Type
                </label>

                <div className="edit-select-wrap">

                  <select
                    name="employmentType"
                    value={formData.employmentType || "Full-time"}
                    onChange={handleChange}
                  >
                    <option>
                      Full-time
                    </option>

                    <option>
                      Part-time
                    </option>

                    <option>
                      Contract
                    </option>

                    <option>
                      Intern
                    </option>
                  </select>

                  <HiOutlineChevronDown
                    size={20}
                    className="edit-field-icon"
                  />
                </div>
              </div>

              <div className="edit-form-group">

                <label>Status</label>

                <div className="edit-select-wrap">

                  <select
                    name="status"
                    value={formData.status || "Active"}
                    onChange={handleChange}
                  >
                    <option>
                      Active
                    </option>

                    <option>
                      On Leave
                    </option>

                    <option>
                      Inactive
                    </option>
                  </select>

                  <HiOutlineChevronDown
                    size={20}
                    className="edit-field-icon"
                  />
                </div>
              </div>

              <div className="edit-form-group">

                <label>
                  Hire Date
                </label>

                <div className="edit-input-icon-wrap">

                  <input
                    type="date"
                    name="hireDate"
                    value={formData.hireDate || ""}
                    onChange={handleChange}
                  />

                  <HiOutlineCalendarDays
                    size={20}
                    className="edit-field-icon"
                  />
                </div>
              </div>

              <div className="edit-form-group">

                <label>
                  Annual Salary
                </label>

                <input
                  type="number"
                  name="annualSalary"
                  value={formData.annualSalary || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">

                <label>
                  Currency
                </label>

                <input
                  type="text"
                  name="currency"
                  value={formData.currency || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* BANK */}

          <section className="edit-form-card">

            <h2 className="edit-form-card-title">
              Bank Information
            </h2>

            <div className="edit-form-grid two-cols">

              <div className="edit-form-group">
                <label>
                  Bank Name
                </label>

                <input
                  type="text"
                  name="bankName"
                  value={formData.bankName || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>
                  Branch
                </label>

                <input
                  type="text"
                  name="branch"
                  value={formData.branch || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>
                  Account Number
                </label>

                <input
                  type="text"
                  name="accountNumber"
                  value={formData.accountNumber || ""}
                  onChange={handleChange}
                />
              </div>

              <div className="edit-form-group">
                <label>
                  SWIFT / BIC Code
                </label>

                <input
                  type="text"
                  name="swiftCode"
                  value={formData.swiftCode || ""}
                  onChange={handleChange}
                />
              </div>
            </div>
          </section>

          {/* NOTES */}

          <section className="edit-form-card">

            <h2 className="edit-form-card-title">
              Additional Notes
            </h2>

            <div className="edit-form-group">

              <textarea
                name="notes"
                value={formData.notes || ""}
                onChange={handleChange}
                placeholder="Any additional notes..."
              ></textarea>
            </div>
          </section>

          <div className="edit-employee-actions">

            <button
              type="button"
              className="edit-btn-cancel"
              onClick={() =>
                navigate(`/employees/${id}`)
              }
            >
              Cancel
            </button>

            <button
              type="submit"
              className="edit-btn-submit"
            >
              <HiOutlineDocumentDuplicate size={18} />

              <span>
                Save Changes
              </span>
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}

export default EditEmployee;