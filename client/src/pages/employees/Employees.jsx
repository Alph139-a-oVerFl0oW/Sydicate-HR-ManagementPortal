import "./Employees.css";
import Sidebar from "../../components/Sidebar";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import { getEmployees } from "../../api/employeeApi";
import {
  HiOutlineMagnifyingGlass,
  HiOutlineChevronDown,
  HiOutlinePlus,
  HiOutlineBuildingOffice2,
  HiOutlineEnvelope,
} from "react-icons/hi2";

const statuses = ["All Status", "Active", "On Leave", "Inactive"];

function Employees() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");

  const departmentFromUrl = searchParams.get("department") || "All Departments";
  const statusFromUrl = searchParams.get("status") || "All Status";

  useEffect(() => {

    const fetchEmployees = async () => {

      try {

        const data = await getEmployees();

        setEmployees(data);

      } catch (error) {

        console.log(error);

        setEmployees([]);
      }
    };

    fetchEmployees();

  }, []);

  const departments = useMemo(() => {
    const currentDepartments = [
      ...new Set(
        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ];

    return ["All Departments", ...currentDepartments];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((employee) => {
      const matchesDepartment =
        departmentFromUrl === "All Departments" ||
        employee.department === departmentFromUrl;

      const matchesStatus =
        statusFromUrl === "All Status" || employee.status === statusFromUrl;

      const searchValue = search.toLowerCase();

      const matchesSearch =
        employee.name?.toLowerCase().includes(searchValue) ||
        employee.email?.toLowerCase().includes(searchValue) ||
        employee.role?.toLowerCase().includes(searchValue) ||
        employee.position?.toLowerCase().includes(searchValue);

      return matchesDepartment && matchesStatus && matchesSearch;
    });
  }, [employees, departmentFromUrl, statusFromUrl, search]);

  const handleDepartmentChange = (e) => {
    const value = e.target.value;
    const nextParams = new URLSearchParams(searchParams);

    if (value === "All Departments") {
      nextParams.delete("department");
    } else {
      nextParams.set("department", value);
    }

    setSearchParams(nextParams);
  };

  const handleStatusChange = (e) => {
    const value = e.target.value;
    const nextParams = new URLSearchParams(searchParams);

    if (value === "All Status") {
      nextParams.delete("status");
    } else {
      nextParams.set("status", value);
    }

    setSearchParams(nextParams);
  };

  return (
    <div className="employees-page">
      <Sidebar />

      <main className="employees-main">
        <div className="employees-header">
          <div>
            <h1 className="employees-title">Employees</h1>
            <p className="employees-subtitle">
              {filteredEmployees.length} team members
            </p>
          </div>

          <Link to="/employees/add" className="employees-add-btn">
            <HiOutlinePlus size={20} />
            <span>Add Employee</span>
          </Link>
        </div>

        <div className="employees-toolbar">
          <div className="employees-search">
            <HiOutlineMagnifyingGlass
              size={20}
              className="employees-search-icon"
            />
            <input
              type="text"
              placeholder="Search by name, email, position..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="employees-select-wrap">
            <select
              className="employees-select"
              value={departmentFromUrl}
              onChange={handleDepartmentChange}
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
            <HiOutlineChevronDown
              size={18}
              className="employees-select-icon"
            />
          </div>

          <div className="employees-select-wrap">
            <select
              className="employees-select"
              value={statusFromUrl}
              onChange={handleStatusChange}
            >
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
            <HiOutlineChevronDown
              size={18}
              className="employees-select-icon"
            />
          </div>
        </div>

        {filteredEmployees.length > 0 ? (
          <div className="employees-grid">
            {filteredEmployees.map((employee) => (
              <div
                className="employee-card"
                key={employee.id}
                onClick={() =>
                  navigate(`/employees/${employee.id}`)
                }
              >
                <div className="employee-card-top">
                  <div className="employee-avatar">{employee.initials}</div>

                  <div className="employee-info">
                    <h3>{employee.name}</h3>
                    <p>{employee.role || employee.position}</p>

                    <div className="employee-meta">
                      <span>
                        <HiOutlineBuildingOffice2 size={15} />
                        {employee.department}
                      </span>

                      <span>
                        <HiOutlineEnvelope size={15} />
                        {employee.email}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`employee-status ${
                      employee.status === "On Leave"
                        ? "employee-status-leave"
                        : employee.status === "Inactive"
                        ? "employee-status-inactive"
                        : "employee-status-active"
                    }`}
                  >
                    {employee.status}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="employees-empty">
            <h3>No employees found</h3>
            <p>This department does not have any employees yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}

export default Employees;