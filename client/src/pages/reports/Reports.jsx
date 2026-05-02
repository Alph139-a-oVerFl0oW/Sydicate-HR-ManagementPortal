import "./Reports.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineUsers,
  HiOutlineArrowTrendingUp,
  HiOutlineCalendarDays,
  HiOutlineExclamationTriangle,
  HiOutlinePresentationChartLine,
  HiOutlineCurrencyDollar,
} from "react-icons/hi2";

const getStoredArray = (key) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const MONTH_LABELS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const formatNumber = (value) => {
  const number = Number(value || 0);
  return Number.isNaN(number) ? "0" : number.toLocaleString();
};

function Reports() {
  const [employees, setEmployees] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [sales, setSales] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);

  useEffect(() => {
    setEmployees(getStoredArray("employees"));
    setLeaveRequests(getStoredArray("leaveRequests"));
    setProjects(getStoredArray("tasks"));
    setSales(getStoredArray("salesRecords"));
    setDailyTasks(getStoredArray("dailyTasks"));
  }, []);

  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().toISOString().slice(0, 7);

  const activeEmployees = employees.filter(
    (employee) =>
      String(employee.status || "").toLowerCase() !== "inactive" &&
      String(employee.status || "").toLowerCase() !== "terminated"
  ).length;

  const overdueProjects = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return projects.filter((project) => {
      const endDate = project.endDate ? new Date(project.endDate) : null;
      if (!endDate || Number.isNaN(endDate.getTime())) return false;

      endDate.setHours(0, 0, 0, 0);

      const status = String(project.status || "").toLowerCase();
      return endDate < today && status !== "completed" && status !== "cancelled";
    });
  }, [projects]);

  const yearlySales = useMemo(() => {
    return sales.filter((item) => String(item.date || "").startsWith(String(currentYear)));
  }, [sales, currentYear]);

  const monthlyRevenueProfitData = useMemo(() => {
    const base = MONTH_LABELS.map((label) => ({
      month: label,
      revenue: 0,
      profit: 0,
    }));

    yearlySales.forEach((sale) => {
      const date = new Date(sale.date);
      if (Number.isNaN(date.getTime())) return;

      const monthIndex = date.getMonth();
      base[monthIndex].revenue += Number(sale.totalRevenue || 0);
      base[monthIndex].profit += Number(sale.profit || 0);
    });

    return base;
  }, [yearlySales]);

  const yearlyRevenue = yearlySales.reduce(
    (sum, item) => sum + Number(item.totalRevenue || 0),
    0
  );

  const yearlyProfit = yearlySales.reduce(
    (sum, item) => sum + Number(item.profit || 0),
    0
  );

  const receivedSalesCount = yearlySales.filter(
    (item) => item.paymentStatus === "Received"
  ).length;

  const paymentSuccessRate = yearlySales.length
    ? Math.round((receivedSalesCount / yearlySales.length) * 100)
    : 0;

  const monthlyTaskProgress = useMemo(() => {
    const employeeMap = new Map();

    employees.forEach((employee) => {
      const employeeId = String(employee.id || employee._id);
      employeeMap.set(employeeId, {
        id: employeeId,
        name: employee.name || "Unnamed",
        total: 0,
        completed: 0,
      });
    });

    dailyTasks.forEach((task) => {
      if (!String(task.date || "").startsWith(currentMonth)) return;

      const employeeId = String(task.employeeId || "");
      if (!employeeMap.has(employeeId)) return;

      const employee = employeeMap.get(employeeId);
      employee.total += 1;

      if (String(task.status || "").toLowerCase() === "completed") {
        employee.completed += 1;
      }
    });

    return Array.from(employeeMap.values())
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total);
  }, [employees, dailyTasks, currentMonth]);

  const departmentCounts = useMemo(() => {
    const counts = {};

    employees.forEach((employee) => {
      const department = employee.department || "Unknown";
      counts[department] = (counts[department] || 0) + 1;
    });

    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [employees]);

  const employmentTypeData = useMemo(() => {
    const counts = {};

    employees.forEach((employee) => {
      const type = employee.employmentType || employee.type || "Full-time";
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(([label, count]) => ({ label, count }));
  }, [employees]);

  const maxRevenueValue = Math.max(
    ...monthlyRevenueProfitData.map((item) => Math.max(item.revenue, item.profit)),
    1
  );

  const maxTaskValue = Math.max(
    ...monthlyTaskProgress.map((item) => Math.max(item.total, item.completed)),
    1
  );

  const maxDepartmentValue = Math.max(
    ...departmentCounts.map((item) => item.count),
    1
  );

  const totalEmploymentCount = employmentTypeData.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const donutBackground =
    employmentTypeData.length > 0
      ? `conic-gradient(
          #f59e0b 0deg ${
            (employmentTypeData[0].count / totalEmploymentCount) * 360
          }deg,
          #2563eb ${
            (employmentTypeData[0].count / totalEmploymentCount) * 360
          }deg ${
            employmentTypeData.length > 1
              ? ((employmentTypeData[0].count + employmentTypeData[1].count) /
                  totalEmploymentCount) *
                360
              : 360
          }deg,
          #10b981 0deg 360deg
        )`
      : "conic-gradient(#e5e7eb 0deg 360deg)";

  return (
    <div className="reports-page">
      <Sidebar />

      <main className="reports-main">
        <div className="reports-header">
          <div>
            <h1>Reports</h1>
            <p>Organization-wide analytics and insights</p>
          </div>
        </div>

        <section className="reports-top-stats">
          <div className="reports-stat-card">
            <span className="reports-stat-icon blue">
              <HiOutlineUsers size={20} />
            </span>
            <h3>{employees.length}</h3>
            <p>Total Employees</p>
          </div>

          <div className="reports-stat-card">
            <span className="reports-stat-icon green">
              <HiOutlineArrowTrendingUp size={20} />
            </span>
            <h3>{activeEmployees}</h3>
            <p>Active</p>
          </div>

          <div className="reports-stat-card">
            <span className="reports-stat-icon orange">
              <HiOutlineCalendarDays size={20} />
            </span>
            <h3>{leaveRequests.length}</h3>
            <p>Leave Requests</p>
          </div>

          <div className="reports-stat-card">
            <span className="reports-stat-icon red">
              <HiOutlineExclamationTriangle size={20} />
            </span>
            <h3>{overdueProjects.length}</h3>
            <p>Overdue Projects</p>
          </div>
        </section>

        <section className="reports-finance-stats">
          <div className="reports-finance-card">
            <span className="reports-stat-icon blue">
              <HiOutlinePresentationChartLine size={20} />
            </span>
            <div>
              <p>YEARLY REVENUE</p>
              <h3>{formatNumber(yearlyRevenue)}</h3>
            </div>
          </div>

          <div className="reports-finance-card">
            <span className="reports-stat-icon green">
              <HiOutlineArrowTrendingUp size={20} />
            </span>
            <div>
              <p>YEARLY PROFIT/LOSS</p>
              <h3 className={yearlyProfit >= 0 ? "green" : "red"}>
                {formatNumber(yearlyProfit)}
              </h3>
            </div>
          </div>

          <div className="reports-finance-card">
            <span className="reports-stat-icon purple">
              <HiOutlineCurrencyDollar size={20} />
            </span>
            <div>
              <p>PAYMENT SUCCESS RATE</p>
              <h3>{paymentSuccessRate}%</h3>
              <small>
                {receivedSalesCount}/{yearlySales.length || 0} sales received
              </small>
            </div>
          </div>
        </section>

        <section className="reports-chart-card full">
          <h2>Yearly Revenue &amp; Profit ({currentYear})</h2>

          <div className="reports-bar-chart revenue-chart">
            {monthlyRevenueProfitData.map((item) => (
              <div key={item.month} className="reports-bar-group">
                <div className="reports-bars">
                  <div
                    className="reports-bar revenue"
                    style={{
                      height: `${(item.revenue / maxRevenueValue) * 180}px`,
                    }}
                    title={`Revenue: ${formatNumber(item.revenue)}`}
                  ></div>
                  <div
                    className="reports-bar profit"
                    style={{
                      height: `${(item.profit / maxRevenueValue) * 180}px`,
                    }}
                    title={`Profit: ${formatNumber(item.profit)}`}
                  ></div>
                </div>
                <span>{item.month}</span>
              </div>
            ))}
          </div>

          <div className="reports-legend">
            <span>
              <i className="revenue"></i>Revenue
            </span>
            <span>
              <i className="profit"></i>Profit
            </span>
          </div>
        </section>

        <section className="reports-grid-two">
          <div className="reports-chart-card">
            <h2>Employee Monthly Progress</h2>
            <p>{new Date(`${currentMonth}-01`).toLocaleDateString("en-US", {
              month: "long",
              year: "numeric",
            })} — Daily Task List</p>

            {monthlyTaskProgress.length > 0 ? (
              <>
                <div className="reports-bar-chart employee-chart">
                  {monthlyTaskProgress.map((item) => (
                    <div key={item.id} className="reports-bar-group employee">
                      <div className="reports-bars">
                        <div
                          className="reports-bar tasks"
                          style={{
                            height: `${(item.total / maxTaskValue) * 170}px`,
                          }}
                          title={`Tasks: ${item.total}`}
                        ></div>
                        <div
                          className="reports-bar profit"
                          style={{
                            height: `${(item.completed / maxTaskValue) * 170}px`,
                          }}
                          title={`Completed: ${item.completed}`}
                        ></div>
                      </div>
                      <span>{item.name.split(" ")[0]}</span>
                    </div>
                  ))}
                </div>

                <div className="reports-legend">
                  <span>
                    <i className="tasks"></i>Tasks
                  </span>
                  <span>
                    <i className="profit"></i>Completed
                  </span>
                </div>
              </>
            ) : (
              <div className="reports-empty-box">No daily task data</div>
            )}
          </div>

          <div className="reports-chart-card">
            <h2>Employment Type Distribution</h2>

            {employmentTypeData.length > 0 ? (
              <div className="reports-donut-wrap">
                <div
                  className="reports-donut"
                  style={{ background: donutBackground }}
                >
                  <div className="reports-donut-inner"></div>
                </div>

                <div className="reports-donut-legend">
                  {employmentTypeData.map((item, index) => (
                    <div key={item.label} className="reports-donut-item">
                      <span
                        className={`dot ${
                          index === 0 ? "amber" : index === 1 ? "blue" : "green"
                        }`}
                      ></span>
                      <span>
                        {item.label} ({item.count})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="reports-empty-box">No employee data</div>
            )}
          </div>

          <div className="reports-chart-card">
            <h2>Headcount by Department</h2>

            {departmentCounts.length > 0 ? (
              <div className="reports-bar-chart department-chart">
                {departmentCounts.map((item) => (
                  <div key={item.name} className="reports-bar-group department">
                    <div className="reports-bars single">
                      <div
                        className="reports-bar department"
                        style={{
                          height: `${(item.count / maxDepartmentValue) * 200}px`,
                        }}
                        title={`${item.name}: ${item.count}`}
                      ></div>
                    </div>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="reports-empty-box">No department data</div>
            )}
          </div>

          <div className="reports-chart-card overdue-card">
            <h2>
              <HiOutlineExclamationTriangle size={20} />
              <span>Overdue Organizational Projects</span>
            </h2>

            {overdueProjects.length > 0 ? (
              <div className="reports-overdue-list">
                {overdueProjects.map((project) => (
                  <div key={project.id} className="reports-overdue-item">
                    <strong>{project.description || "Untitled Project"}</strong>
                    <p>
                      End Date: {project.endDate || "N/A"} · Status:{" "}
                      {project.status || "N/A"}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="reports-empty-box">No overdue projects</div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Reports;