import "./Dashboard.css";
import Sidebar from "../../components/AdminSidebar";
import Navbar from "../../components/Navbar";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ProfileModal from "../../components/ProfileModal";
import { useAuth } from "../../context/AuthContext";
import {
  HiOutlineUsers,
  HiOutlineUserGroup,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineBell,
} from "react-icons/hi2";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { getEmployees } from "../../api/employeeApi";
import { getLeaves } from "../../api/leaveApi";
import { getAttendance } from "../../api/attendanceApi";
import { getDailyTasks } from "../../api/dailyTaskApi";
import { getProjects } from "../../api/projectApi";

function Dashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [activities, setActivities] = useState([]);
  const [projectStats, setProjectStats] = useState([]);
  const [monthlyTaskStats, setMonthlyTaskStats] = useState([]);
  const { currentUser } = useAuth();
  const [showProfileModal, setShowProfileModal] = useState(false);


  useEffect(() => {
    loadDashboard();
  }, []);

  const getToday = () => {
    return new Date().toISOString().split("T")[0];
  };

  const loadDashboard = async () => {
    try {
      const employeeData = await getEmployees();
      const leaveData = await getLeaves();
      const attendanceData = await getAttendance();
      const taskData = await getDailyTasks();
      const projectData = await getProjects();
      const today = getToday();

      const todayTasks = taskData.filter(
        (task) => task.task_date === today && !task.is_deleted
      );

      const activeTaskEmployeeIds = new Set(
        todayTasks.map((task) => task.employee_id).filter(Boolean)
      );

      const todayAbsent = attendanceData.filter(
        (item) =>
          item.attendance_date === today &&
          item.status === "Absent"
      );

      const pendingLeaves = leaveData.filter(
        (leave) => leave.status === "Pending"
      );

      setStats([
        {
          title: "TOTAL EMPLOYEES",
          value: employeeData.length,
          subtitle: "View all employees",
          icon: <HiOutlineUsers size={26} color="#2563EB" />,
          iconClass: "dashboard-stat-icon dashboard-stat-icon-blue",
          onClick: () => navigate("/employees"),
        },
        {
          title: "EMPLOYEES ACTIVE",
          value: activeTaskEmployeeIds.size,
          subtitle: "Active in daily tasks",
          icon: <HiOutlineUserGroup size={26} color="#059669" />,
          iconClass: "dashboard-stat-icon dashboard-stat-icon-green",
          onClick: () => navigate("/daily-task-list"),
        },
        {
          title: "ABSENT TODAY",
          value: todayAbsent.length,
          subtitle: "Not present today",
          icon: <HiOutlineCalendarDays size={26} color="#EF4444" />,
          iconClass: "dashboard-stat-icon dashboard-stat-icon-yellow",
          onClick: () => navigate("/attendance?status=Absent"),
        },
        {
          title: "PENDING REQUESTS",
          value: pendingLeaves.length,
          subtitle: "Awaiting approval",
          icon: <HiOutlineClock size={26} color="#7C3AED" />,
          iconClass: "dashboard-stat-icon dashboard-stat-icon-purple",
          onClick: () => navigate("/leave-requests?status=Pending"),
        },
      ]);

      const colors = [
        "#F4A300",
        "#3D7BEA",
        "#19B47A",
        "#8B5CF6",
        "#EF4444",
        "#E84393",
        "#11B7D8",
        "#F97316",
        "#64748B",
      ];

      const departmentCounts = {};

      employeeData.forEach((employee) => {
        const department = employee.department || "Unknown";

        departmentCounts[department] =
          (departmentCounts[department] || 0) + 1;
      });

      setDepartmentData(
        Object.entries(departmentCounts).map(
          ([department, count], index) => ({
            name: `${department} (${count})`,
            value: count,
            color: colors[index % colors.length],
          })
        )
      );

      const leaveActivities = leaveData.slice(0, 5).map((leave) => ({
        title: `${leave.employee_name} requested ${leave.leave_type}`,
        date: leave.created_at
          ? new Date(leave.created_at).toLocaleDateString()
          : "-",
        colorClass: "activity-icon activity-icon-blue",
        icon: "📅",
      }));

      const employeeActivities = employeeData.slice(0, 5).map((employee) => ({
        title: `${employee.name} joined ${employee.department || "Unknown"}`,
        date: employee.hire_date || "-",
        colorClass: "activity-icon activity-icon-green",
        icon: "↗",
      }));
      const projectCounts = {};

      projectData.forEach((project) => {
        const status = project.status || "Unknown";
        projectCounts[status] = (projectCounts[status] || 0) + 1;
      });

      setProjectStats(
        Object.entries(projectCounts).map(([status, count]) => ({
          status,
          count,
        }))
      );

      const lastThreeMonths = [];

      for (let i = 2; i >= 0; i--) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);

        lastThreeMonths.push({
          key: `${date.getFullYear()}-${date.getMonth()}`,
          label: date.toLocaleString("en-US", {
            month: "short",
            year: "2-digit",
          }),
          completed: 0,
          inProgress: 0,
          pending: 0,
          employeeNamesByStatus: {
            completed: [],
            inProgress: [],
            pending: [],
          },
        });
      }

      taskData.forEach((task) => {
        if (!task.task_date || task.is_deleted) return;

        const date = new Date(task.task_date);
        const key = `${date.getFullYear()}-${date.getMonth()}`;

        const monthItem = lastThreeMonths.find(
          (item) => item.key === key
        );

        if (!monthItem) return;

      const employeeName =
        task.employees?.name ||
        task.employee_name ||
        task.users?.name ||
        "Unknown";

      const status = String(task.status || "")
        .trim()
        .toLowerCase();

      if (status === "completed") {
        monthItem.completed += 1;

        if (!monthItem.employeeNamesByStatus.completed.includes(employeeName)) {
          monthItem.employeeNamesByStatus.completed.push(employeeName);
        }
      } else if (status === "in progress") {
        monthItem.inProgress += 1;

        if (!monthItem.employeeNamesByStatus.inProgress.includes(employeeName)) {
          monthItem.employeeNamesByStatus.inProgress.push(employeeName);
        }
      } else {
        monthItem.pending += 1;

        if (!monthItem.employeeNamesByStatus.pending.includes(employeeName)) {
          monthItem.employeeNamesByStatus.pending.push(employeeName);
        }
      }
      });

      setMonthlyTaskStats(lastThreeMonths);
      setActivities([...leaveActivities, ...employeeActivities]);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="dashboard-page">
      <Sidebar />

      <main className="dashboard-main">
      <div className="dashboard-header-row">
        <Navbar />
        <div className="dashboard-topbar">
          <button
            className="dashboard-notification-btn"
            onClick={() => navigate("/notifications")}
          >
            <HiOutlineBell size={24} />
            <span className="dashboard-notification-badge">1</span>
          </button>
          <button
            className="dashboard-profile-btn"
            onClick={() => setShowProfileModal(true)}
          >
            <div>
              <strong>{currentUser?.name}</strong>
              <span>{currentUser?.role}</span>
            </div>

            <div className="dashboard-profile-avatar">
              {currentUser?.name
                ?.split(" ")
                .map((word) => word[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
          </button>
        </div>
      </div>
        <section className="dashboard-stats">
          {stats.map((item) => (
            <div
              key={item.title}
              className="dashboard-stat-card"
              onClick={item.onClick}
            >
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
          <div
            className="dashboard-panel dashboard-chart-panel"
            onClick={() => navigate("/departments")}
          >
            <h2 className="dashboard-panel-title">
              Department Distribution
            </h2>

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

                  <span className="dashboard-legend-text">
                    {item.name}
                  </span>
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
                    <p className="dashboard-activity-title">
                      {item.title}
                    </p>

                    <p className="dashboard-activity-date">
                      ◔ {item.date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="dashboard-extra-graphs">
          <div
            className="dashboard-panel dashboard-clickable-panel"
            onClick={() => navigate("/task-management")}
          >
            <h2 className="dashboard-panel-title">Project Statistics</h2>
            <p className="dashboard-panel-subtitle">
              Organizational Projects by status
            </p>

            <div className="dashboard-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={projectStats}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />

                  <Bar dataKey="count" radius={[8, 8, 0, 0]}>
                    {projectStats.map((entry, index) => {
                     const status = String(entry.status || "")
                      .trim()
                      .toLowerCase();

                    let color = "#3b82f6"; // Not Started = Blue

                    if (status === "completed") color = "#10b981"; // Green

                    if (status === "issued") color = "#f59e0b"; // Orange

                    if (status === "bidded") color = "#f59e0b"; // Orange

                    if (status === "processing") color = "#f0e40a"; // Bright Yellow

                    if (status === "overdue") color = "#ef4444"; // Red

                    if (status === "cancelled") color = "#ef4444"; // Red

                    if (status === "not started") color = "#3b82f6"; // Blue
                      return (
                        <Cell
                          key={`project-bar-${index}`}
                          fill={color}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div
            className="dashboard-panel dashboard-clickable-panel"
            onClick={() => navigate("/monthly-tasks")}
          >
            <h2 className="dashboard-panel-title">Monthly Task Overview</h2>
            <p className="dashboard-panel-subtitle">
              Employee task activity over the last 3 months
            </p>

            <div className="dashboard-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTaskStats}>
                  <CartesianGrid strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="label" />
                  <YAxis allowDecimals={false} />
                  <Tooltip
                    shared={false}
                    formatter={(value, name, props) => {
                      const key = props.dataKey;

                      const names =
                        props.payload?.employeeNamesByStatus?.[key] || [];

                      return [
                        names.length > 0
                          ? `${value} task(s): ${names.join(", ")}`
                          : `${value} task(s)`,
                        name,
                      ];
                    }}
                  />

                  <Bar dataKey="completed" fill="#334155" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="inProgress" fill="#94a3b8" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="pending" fill="#e2e8f0" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>
      </main>
      {showProfileModal && (
      <ProfileModal
        currentUser={currentUser}
        closeModal={() => setShowProfileModal(false)}
      />
    )}
    </div>
  );
}

export default Dashboard;