import "./Dashboard.css";
import Sidebar from "../../components/AdminSidebar";
import Navbar from "../../components/Navbar";
import {
  HiOutlineUsers,
  HiOutlineUser,
  HiOutlineCalendarDays,
  HiOutlineClock,
} from "react-icons/hi2";
import { ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

const stats = [
  {
    title: "TOTAL EMPLOYEES",
    value: "12",
    subtitle: "View all employees",
    icon: <HiOutlineUsers size={26} color="#2563EB" />,
    iconClass: "dashboard-stat-icon dashboard-stat-icon-blue",
  },
  {
    title: "ACTIVE",
    value: "11",
    subtitle: "Currently working",
    icon: <HiOutlineUser size={26} color="#059669" />,
    iconClass: "dashboard-stat-icon dashboard-stat-icon-green",
  },
  {
    title: "ON LEAVE",
    value: "1",
    subtitle: "Away from work",
    icon: <HiOutlineCalendarDays size={26} color="#F59E0B" />,
    iconClass: "dashboard-stat-icon dashboard-stat-icon-yellow",
  },
  {
    title: "PENDING REQUESTS",
    value: "1",
    subtitle: "Awaiting approval",
    icon: <HiOutlineClock size={26} color="#7C3AED" />,
    iconClass: "dashboard-stat-icon dashboard-stat-icon-purple",
  },
];

const departmentData = [
  { name: "Sales (2)", value: 2, color: "#F4A300" },
  { name: "IT (2)", value: 2, color: "#3D7BEA" },
  { name: "Marketing (1)", value: 1, color: "#19B47A" },
  { name: "Legal (1)", value: 1, color: "#8B5CF6" },
  { name: "Logistics (1)", value: 1, color: "#EF4444" },
  { name: "Finance (2)", value: 2, color: "#E84393" },
  { name: "Executive (1)", value: 1, color: "#11B7D8" },
  { name: "Human Resources (1)", value: 1, color: "#F97316" },
  { name: "Operations (1)", value: 1, color: "#64748B" },
];

const activities = [
  {
    title: "Lisa Park requested Annual leave",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-blue",
    icon: "📅",
  },
  {
    title: "Emily Thompson requested Sick leave",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-blue",
    icon: "📅",
  },
  {
    title: "Ahmed Hassan requested Personal leave",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-pink",
    icon: "📅",
  },
  {
    title: "Daniel Foster requested Annual leave",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-yellow",
    icon: "📅",
  },
  {
    title: "Emily Thompson joined Sales",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-green",
    icon: "↗",
  },
  {
    title: "Michael Okonkwo joined IT",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-green",
    icon: "↗",
  },
  {
    title: "Lisa Park joined Marketing",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-green",
    icon: "↗",
  },
  {
    title: "Robert Williams joined Legal",
    date: "Mar 15, 2026",
    colorClass: "activity-icon activity-icon-green",
    icon: "↗",
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">
      <Sidebar />

      <main className="dashboard-main">
        <Navbar />

        <section className="dashboard-stats">
          {stats.map((item) => (
            <div key={item.title} className="dashboard-stat-card">
              <div className="dashboard-stat-top">
                <div>
                  <p className="dashboard-stat-title">{item.title}</p>
                  <h3 className="dashboard-stat-value">{item.value}</h3>
                  <p className="dashboard-stat-subtitle">{item.subtitle}</p>
                </div>

                <div className={item.iconClass}>{item.icon}</div>
              </div>
            </div>
          ))}
        </section>

        <section className="dashboard-bottom">
          <div className="dashboard-panel dashboard-chart-panel">
            <h2 className="dashboard-panel-title">Department Distribution</h2>

            <div className="dashboard-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={departmentData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={104}
                    paddingAngle={2}
                    stroke="none"
                  >
                    {departmentData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="dashboard-legend">
              {departmentData.map((item) => (
                <div key={item.name} className="dashboard-legend-item">
                  <span
                    className="dashboard-legend-dot"
                    style={{ backgroundColor: item.color }}
                  ></span>
                  <span className="dashboard-legend-text">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="dashboard-panel dashboard-activity-panel">
            <h2 className="dashboard-panel-title">Recent Activity</h2>

            <div className="dashboard-activity-list">
              {activities.map((item, index) => (
                <div key={index} className="dashboard-activity-item">
                  <div className={item.colorClass}>{item.icon}</div>

                  <div className="dashboard-activity-content">
                    <p className="dashboard-activity-title">{item.title}</p>
                    <p className="dashboard-activity-date">◔ {item.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;