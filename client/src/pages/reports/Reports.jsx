import "./Reports.css";
import Sidebar from "../../components/Sidebar";
import {
  HiOutlineUsers,
  HiOutlineArrowTrendingUp,
  HiOutlineCalendarDays,
  HiOutlineExclamationTriangle,
  HiOutlineChartBar,
  HiOutlineCurrencyDollar,
} from "react-icons/hi2";

function Reports() {
  const yearlyRevenueData = [
    { month: "Jan", revenue: 0, profit: 0 },
    { month: "Feb", revenue: 0, profit: 0 },
    { month: "Mar", revenue: 0, profit: 0 },
    { month: "Apr", revenue: 500, profit: 100 },
    { month: "May", revenue: 0, profit: 0 },
    { month: "Jun", revenue: 0, profit: 0 },
    { month: "Jul", revenue: 0, profit: 0 },
    { month: "Aug", revenue: 0, profit: 0 },
    { month: "Sep", revenue: 0, profit: 0 },
    { month: "Oct", revenue: 0, profit: 0 },
    { month: "Nov", revenue: 0, profit: 0 },
    { month: "Dec", revenue: 0, profit: 0 },
  ];

  const employeeProgress = [
    {
      name: "Amir",
      tasks: 3,
      completed: 1,
    },
    {
      name: "Mamun",
      tasks: 1,
      completed: 1,
    },
  ];

  const departmentData = [
    {
      name: "Sales",
      total: 1,
    },
    {
      name: "Marketing",
      total: 1,
    },
    {
      name: "IT",
      total: 2,
    },
    {
      name: "Legal",
      total: 1,
    },
  ];

  const overdueProjects = [];

  const totalEmployees = 5;
  const activeEmployees = 3;
  const leaveRequests = 5;
  const overdueCount = overdueProjects.length;

  const yearlyRevenue = yearlyRevenueData.reduce(
    (acc, item) => acc + item.revenue,
    0
  );

  const yearlyProfit = yearlyRevenueData.reduce(
    (acc, item) => acc + item.profit,
    0
  );

  const receivedPayments = 1;
  const totalPayments = 1;

  const successRate = totalPayments
    ? Math.round((receivedPayments / totalPayments) * 100)
    : 0;

  return (
    <div className="reports-page">
      <Sidebar />

      <main className="reports-main">
        <div className="reports-header">
          <h1>Reports</h1>
          <p>Organization-wide analytics and insights</p>
        </div>

        <div className="reports-top-stats">
          <div className="reports-stat-card">
            <div className="reports-stat-icon blue">
              <HiOutlineUsers size={20} />
            </div>

            <h3>{totalEmployees}</h3>
            <p>Total Employees</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-icon green">
              <HiOutlineArrowTrendingUp size={20} />
            </div>

            <h3>{activeEmployees}</h3>
            <p>Active</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-icon orange">
              <HiOutlineCalendarDays size={20} />
            </div>

            <h3>{leaveRequests}</h3>
            <p>Leave Requests</p>
          </div>

          <div className="reports-stat-card">
            <div className="reports-stat-icon red">
              <HiOutlineExclamationTriangle size={20} />
            </div>

            <h3>{overdueCount}</h3>
            <p>Overdue Projects</p>
          </div>
        </div>

        <div className="reports-finance-stats">
          <div className="reports-finance-card">
            <div className="reports-stat-icon blue">
              <HiOutlineChartBar size={20} />
            </div>

            <div>
              <p>YEARLY REVENUE</p>
              <h3>{yearlyRevenue}</h3>
            </div>
          </div>

          <div className="reports-finance-card">
            <div className="reports-stat-icon green">
              <HiOutlineArrowTrendingUp size={20} />
            </div>

            <div>
              <p>YEARLY PROFIT/LOSS</p>

              <h3 className={yearlyProfit >= 0 ? "green" : "red"}>
                {yearlyProfit}
              </h3>
            </div>
          </div>

          <div className="reports-finance-card">
            <div className="reports-stat-icon purple">
              <HiOutlinePercentBadge size={20} />
            </div>

            <div>
              <p>PAYMENT SUCCESS RATE</p>

              <h3>{successRate}%</h3>

              <small>
                {receivedPayments}/{totalPayments} sales received
              </small>
            </div>
          </div>
        </div>

        <div className="reports-chart-card full">
          <h2>Yearly Revenue & Profit (2026)</h2>

          <div className="reports-bar-chart yearly">
            {yearlyRevenueData.map((item) => (
              <div className="reports-bar-group" key={item.month}>
                <div className="reports-bars">
                  <div
                    className="reports-bar revenue"
                    style={{
                      height: `${item.revenue * 0.38}px`,
                    }}
                  />

                  <div
                    className="reports-bar profit"
                    style={{
                      height: `${item.profit}px`,
                    }}
                  />
                </div>

                <span>{item.month}</span>
              </div>
            ))}
          </div>

          <div className="reports-legend">
            <span>
              <i className="revenue" />
              Revenue
            </span>

            <span>
              <i className="profit" />
              Profit
            </span>
          </div>
        </div>

        <div className="reports-grid-two">
          <div className="reports-chart-card">
            <h2>Employee Monthly Progress</h2>

            <p>May 2026 — Daily Task List</p>

            <div className="reports-bar-chart employee">
              {employeeProgress.map((employee) => (
                <div className="reports-bar-group" key={employee.name}>
                  <div className="reports-bars">
                    <div
                      className="reports-bar tasks"
                      style={{
                        height: `${employee.tasks * 55}px`,
                      }}
                    />

                    <div
                      className="reports-bar profit"
                      style={{
                        height: `${employee.completed * 55}px`,
                      }}
                    />
                  </div>

                  <span>{employee.name}</span>
                </div>
              ))}
            </div>

            <div className="reports-legend">
              <span>
                <i className="tasks" />
                Tasks
              </span>

              <span>
                <i className="profit" />
                Completed
              </span>
            </div>
          </div>

          <div className="reports-chart-card">
            <h2>Employment Type Distribution</h2>

            <div className="reports-donut-wrap">
              <div
                className="reports-donut"
                style={{
                  background:
                    "conic-gradient(#f59e0b 0% 100%)",
                }}
              >
                <div className="reports-donut-inner" />
              </div>

              <div className="reports-donut-legend">
                <div className="reports-donut-item">
                  <span className="dot amber" />
                  <span>Full-time (5)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="reports-grid-two">
          <div className="reports-chart-card">
            <h2>Headcount by Department</h2>

            <div className="reports-bar-chart department-chart">
              {departmentData.map((department) => (
                <div className="reports-bar-group" key={department.name}>
                  <div className="reports-bars single">
                    <div
                      className="reports-bar department"
                      style={{
                        height: `${department.total * 80}px`,
                      }}
                    />
                  </div>

                  <span>{department.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="reports-chart-card">
            <h2>
              <HiOutlineExclamationTriangle color="#ef4444" />
              Overdue Organizational Projects
            </h2>

            {overdueProjects.length > 0 ? (
              <div className="reports-overdue-list">
                {overdueProjects.map((project, index) => (
                  <div className="reports-overdue-item" key={index}>
                    <strong>{project.title}</strong>
                    <p>{project.deadline}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="reports-empty-box">
                <p>No overdue projects</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Reports;