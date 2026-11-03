import "./Departments.css";
import Sidebar from "../../components/Sidebar";
import { useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import { HiOutlineUsers } from "react-icons/hi2";

import { getEmployees } from "../../api/employeeApi";

const defaultEmojiMap = {
  Executive: "👔",
  Finance: "💰",
  "Human Resources": "👥",
  Operations: "⚙️",
  Sales: "📈",
  Marketing: "📣",
  IT: "💻",
  Legal: "⚖️",
  Logistics: "🚚",
  Productions: "🏭",
  Maintenance: "🔧",
  "Inspection & Packaging": "🔍",
};

function Departments() {

  const navigate = useNavigate();

  const [employees, setEmployees] = useState([]);

  useEffect(() => {

    const fetchEmployees = async () => {

      try {

        const data = await getEmployees();

        setEmployees(data);

      } catch (error) {

        console.log(error);
      }
    };

    fetchEmployees();

  }, []);

  const departments = useMemo(() => {

    const departmentNames = [

      ...new Set(

        employees
          .map((employee) => employee.department)
          .filter(Boolean)
      ),
    ];

    return departmentNames.map((departmentNameValue) => {

      const departmentEmployees = employees.filter(
        (employee) =>
          employee.department === departmentNameValue
      );

      const activeEmployees = departmentEmployees.filter(
        (employee) =>
          employee.status === "Active"
      );

      const salaries = departmentEmployees

        .map((employee) =>
          Number(
            employee.annual_salary
          )
        )

        .filter(
          (salary) =>
            !Number.isNaN(salary) &&
            salary > 0
        );

      const avgSalary =

        salaries.length > 0

          ? Math.round(

              salaries.reduce(
                (total, salary) =>
                  total + salary,
                0
              ) / salaries.length
            )

          : 0;

      return {

        id: departmentNameValue,

        name: departmentNameValue,

        emoji:
          defaultEmojiMap[
            departmentNameValue
          ] || "🏢",

        total:
          departmentEmployees.length,

        active:
          activeEmployees.length,

        avgSalary:
          avgSalary > 0
            ? `${Math.round(avgSalary / 1000)}k`
            : "0k",
      };
    });

  }, [employees]);

  const handleDepartmentClick = (
    departmentNameValue
  ) => {

    navigate(
      `/employees?department=${encodeURIComponent(
        departmentNameValue
      )}`
    );
  };

  return (

    <div className="departments-page">

      <Sidebar />

      <main className="departments-main">

        <div className="departments-topbar">

          <div className="departments-header">

            <h1 className="departments-title">
              Departments
            </h1>

            <p className="departments-subtitle">

              {departments.length}
              {" "}
              departments across the organization

            </p>
          </div>
        </div>

        <div className="departments-grid">

          {departments.map((department) => (

            <div
              key={department.id}
              className="department-card-wrap"
            >

              <button
                className="department-card"
                onClick={() =>
                  handleDepartmentClick(
                    department.name
                  )
                }
              >
                <div className="department-card-header">
                  <span className="department-emoji">
                    {department.emoji}
                  </span>

                  <div>
                    <h3 className="department-name">
                      {department.name}
                    </h3>
                  </div>
                </div>

                <div className="department-stats">

                  <div className="department-stat-box department-stat-total">

                    <HiOutlineUsers size={20} />

                    <h4>
                      {department.total}
                    </h4>

                    <p>TOTAL</p>
                  </div>

                  <div className="department-stat-box department-stat-active">

                    <div className="department-dot"></div>

                    <h4>
                      {department.active}
                    </h4>

                    <p>ACTIVE</p>
                  </div>

                  <div className="department-stat-box department-stat-salary">

                    <h4>
                      {department.avgSalary}
                    </h4>

                    <p>
                      AVG SAL. (BDT)
                    </p>
                  </div>
                </div>
                <div className="department-view-row">
                <span>View employees</span>
                <span>›</span>
              </div>
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default Departments;