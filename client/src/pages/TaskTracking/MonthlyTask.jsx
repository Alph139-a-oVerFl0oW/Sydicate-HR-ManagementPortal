import "./MonthlyTask.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineCalendarDays,
  HiOutlineCheckCircle,
  HiOutlineChartBar,
  HiOutlineMagnifyingGlass,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
} from "react-icons/hi2";

function MonthlyTask() {
  const [employees, setEmployees] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [search, setSearch] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("All Employees");
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(
      2,
      "0"
    )}`;
  });
  const [expandedEmployeeId, setExpandedEmployeeId] = useState(null);

  useEffect(() => {
    const loadData = () => {
      try {
        const savedEmployees = JSON.parse(localStorage.getItem("employees")) || [];
        setEmployees(Array.isArray(savedEmployees) ? savedEmployees : []);
      } catch {
        setEmployees([]);
      }

      const possibleKeys = [
        "dailyTasks",
        "employeeDailyTasks",
        "daily-task-list",
        "tasksDaily",
      ];

      let foundTasks = [];

      for (const key of possibleKeys) {
        try {
          const savedTasks = JSON.parse(localStorage.getItem(key)) || [];
          if (Array.isArray(savedTasks) && savedTasks.length > 0) {
            foundTasks = savedTasks;
            break;
          }
        } catch {
          // ignore bad localStorage data
        }
      }

      setDailyTasks(Array.isArray(foundTasks) ? foundTasks : []);
    };

    loadData();
    window.addEventListener("storage", loadData);
    window.addEventListener("focus", loadData);

    return () => {
      window.removeEventListener("storage", loadData);
      window.removeEventListener("focus", loadData);
    };
  }, []);

  const getEmployeeId = (employee) => String(employee?.id || employee?._id || "");
  const getEmployeeName = (employee) => employee?.name || "Unnamed Employee";

  const getInitials = (name = "") =>
    name
      .split(" ")
      .filter(Boolean)
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const getTaskEmployeeId = (task) =>
    String(
      task?.employeeId ||
        task?.empId ||
        task?.userId ||
        task?.assignedTo ||
        task?.employee?.id ||
        task?.employee?._id ||
        ""
    );

  const getTaskDate = (task) => task?.date || task?.taskDate || "";
  const getTaskTitle = (task) => task?.title || task?.taskTitle || "Untitled Task";
  const getTaskDescription = (task) => task?.description || task?.notes || "";
  const getTaskCategory = (task) => task?.category || "Other";
  const getTaskStatus = (task) => task?.status || "Pending";
  const getTaskStartTime = (task) => task?.startTime || "";
  const getTaskEndTime = (task) => task?.endTime || "";

  const parseTimeToMinutes = (timeString) => {
    if (!timeString) return null;

    const value = String(timeString).trim();

    // 12-hour: 10:15 AM
    const match12 = value.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    if (match12) {
      let hour = Number(match12[1]);
      const minute = Number(match12[2]);
      const period = match12[3].toUpperCase();

      if (period === "AM" && hour === 12) hour = 0;
      if (period === "PM" && hour !== 12) hour += 12;

      return hour * 60 + minute;
    }

    // 24-hour: 14:30
    const match24 = value.match(/^(\d{1,2}):(\d{2})$/);
    if (match24) {
      const hour = Number(match24[1]);
      const minute = Number(match24[2]);

      if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
        return hour * 60 + minute;
      }
    }

    return null;
  };

  const getTaskMinutes = (task) => {
    if (
      typeof task?.durationMinutes === "number" &&
      !Number.isNaN(task.durationMinutes)
    ) {
      return task.durationMinutes;
    }

    const startMinutes = parseTimeToMinutes(getTaskStartTime(task));
    const endMinutes = parseTimeToMinutes(getTaskEndTime(task));

    if (
      startMinutes !== null &&
      endMinutes !== null &&
      endMinutes >= startMinutes
    ) {
      return endMinutes - startMinutes;
    }

    const durationText = task?.duration || task?.durationLabel || "";
    const hourMatch = String(durationText).match(/(\d+)\s*h/i);
    const minuteMatch = String(durationText).match(/(\d+)\s*m/i);

    if (hourMatch || minuteMatch) {
      const hours = hourMatch ? Number(hourMatch[1]) : 0;
      const minutes = minuteMatch ? Number(minuteMatch[1]) : 0;
      return hours * 60 + minutes;
    }

    return 0;
  };

  const formatHoursCard = (minutes) => {
    if (!minutes || minutes <= 0) return "0m";

    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (hours > 0 && mins === 0) return `${hours}h`;
    if (hours === 0) return `${mins}m`;
    return `${hours}h ${mins}m`;
  };

  const monthTasks = useMemo(() => {
    return dailyTasks.filter((task) => {
      const taskDate = getTaskDate(task);
      return taskDate && String(taskDate).slice(0, 7) === selectedMonth;
    });
  }, [dailyTasks, selectedMonth]);

  const filteredEmployeeSummaries = useMemo(() => {
    const summaries = employees.map((employee) => {
      const employeeId = getEmployeeId(employee);

      const employeeTasks = monthTasks.filter(
        (task) => getTaskEmployeeId(task) === employeeId
      );

      const searchedTasks = employeeTasks.filter((task) => {
        if (!search.trim()) return true;

        const value = search.trim().toLowerCase();

        return (
          getTaskTitle(task).toLowerCase().includes(value) ||
          getTaskDescription(task).toLowerCase().includes(value) ||
          getTaskCategory(task).toLowerCase().includes(value) ||
          getTaskStatus(task).toLowerCase().includes(value) ||
          getEmployeeName(employee).toLowerCase().includes(value)
        );
      });

      const completedTasks = searchedTasks.filter(
        (task) => String(getTaskStatus(task)).toLowerCase() === "completed"
      ).length;

      const totalMinutes = searchedTasks.reduce(
        (sum, task) => sum + getTaskMinutes(task),
        0
      );

      return {
        employee,
        tasks: searchedTasks,
        totalTasks: searchedTasks.length,
        completedTasks,
        totalMinutes,
      };
    });

    return summaries
      .filter((item) => {
        const matchesEmployee =
          employeeFilter === "All Employees" ||
          getEmployeeId(item.employee) === employeeFilter;

        return matchesEmployee && item.totalTasks > 0;
      })
      .sort((a, b) => b.totalTasks - a.totalTasks);
  }, [employees, monthTasks, search, employeeFilter]);

  const totalTasks = filteredEmployeeSummaries.reduce(
    (sum, item) => sum + item.totalTasks,
    0
  );

  const totalCompleted = filteredEmployeeSummaries.reduce(
    (sum, item) => sum + item.completedTasks,
    0
  );

  const activeEmployees = filteredEmployeeSummaries.length;

  const toggleExpand = (employeeId) => {
    setExpandedEmployeeId((prev) => (prev === employeeId ? null : employeeId));
  };

  const getCompletionPercent = (completed, total) => {
    if (!total) return 0;
    return Math.round((completed / total) * 100);
  };

  const getCategoryClass = (category) => {
    const value = String(category).toLowerCase();

    if (value.includes("client")) return "monthly-category-client";
    if (value.includes("report")) return "monthly-category-reporting";
    if (value.includes("develop")) return "monthly-category-development";
    if (value.includes("meeting")) return "monthly-category-meeting";
    if (value.includes("maintenance")) return "monthly-category-maintenance";
    return "monthly-category-default";
  };

  const getStatusClass = (status) => {
    const value = String(status).toLowerCase();

    if (value === "completed") return "monthly-status-completed";
    if (value.includes("progress")) return "monthly-status-progress";
    if (value === "pending") return "monthly-status-pending";
    return "monthly-status-default";
  };

  return (
    <div className="monthly-task-page">
      <Sidebar />

      <main className="monthly-task-main">
        <div className="monthly-task-header">
          <div>
            <h1>Monthly Task Report</h1>
            <p>Full monthly task history for all employees</p>
          </div>

          <input
            type="month"
            className="monthly-task-month-picker"
            value={selectedMonth}
            onChange={(e) => {
              setSelectedMonth(e.target.value);
              setExpandedEmployeeId(null);
            }}
          />
        </div>

        <section className="monthly-task-stats monthly-task-stats-three">
          <div className="monthly-task-stat-card">
            <div className="monthly-task-stat-icon blue">
              <HiOutlineCalendarDays size={20} />
            </div>
            <h2>{totalTasks}</h2>
            <p>Total Tasks</p>
          </div>

          <div className="monthly-task-stat-card">
            <div className="monthly-task-stat-icon green">
              <HiOutlineCheckCircle size={20} />
            </div>
            <h2>{totalCompleted}</h2>
            <p>Completed</p>
          </div>

          <div className="monthly-task-stat-card">
            <div className="monthly-task-stat-icon purple">
              <HiOutlineChartBar size={20} />
            </div>
            <h2>{activeEmployees}</h2>
            <p>Employees</p>
          </div>
        </section>

        <div className="monthly-task-toolbar">
          <div className="monthly-task-search">
            <HiOutlineMagnifyingGlass size={20} />
            <input
              type="text"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setExpandedEmployeeId(null);
              }}
            />
          </div>

          <select
            value={employeeFilter}
            onChange={(e) => {
              setEmployeeFilter(e.target.value);
              setExpandedEmployeeId(null);
            }}
          >
            <option value="All Employees">All Employees</option>
            {employees.map((employee) => (
              <option key={getEmployeeId(employee)} value={getEmployeeId(employee)}>
                {getEmployeeName(employee)}
              </option>
            ))}
          </select>
        </div>

        <section className="monthly-task-list">
          {filteredEmployeeSummaries.length > 0 ? (
            filteredEmployeeSummaries.map((item) => {
              const employee = item.employee;
              const employeeId = getEmployeeId(employee);
              const employeeName = getEmployeeName(employee);
              const completionPercent = getCompletionPercent(
                item.completedTasks,
                item.totalTasks
              );
              const isExpanded = expandedEmployeeId === employeeId;

              return (
                <div className="monthly-employee-card" key={employeeId}>
                  <button
                    type="button"
                    className="monthly-employee-summary"
                    onClick={() => toggleExpand(employeeId)}
                  >
                    <div className="monthly-employee-left">
                      <div className="monthly-employee-avatar">
                        {getInitials(employeeName)}
                      </div>

                      <div className="monthly-employee-info">
                        <h3>{employeeName}</h3>
                        <p>
                          {item.totalTasks} tasks · {item.completedTasks} completed ·{" "}
                          {formatHoursCard(item.totalMinutes)} logged
                        </p>
                      </div>
                    </div>

                    <div className="monthly-employee-right">
                      <div className="monthly-progress-wrap">
                        <div className="monthly-progress-bar">
                          <div
                            className="monthly-progress-fill"
                            style={{ width: `${completionPercent}%` }}
                          ></div>
                        </div>
                        <span>{completionPercent}%</span>
                      </div>

                      {isExpanded ? (
                        <HiOutlineChevronUp size={20} />
                      ) : (
                        <HiOutlineChevronDown size={20} />
                      )}
                    </div>
                  </button>

                  {isExpanded && (
                    <div className="monthly-employee-details">
                      <div className="monthly-details-head">
                        <span>Date</span>
                        <span>Task</span>
                        <span>Category</span>
                        <span>Hours</span>
                        <span>Status</span>
                      </div>

                      {item.tasks
                        .sort((a, b) => {
                          const dateDiff =
                            new Date(getTaskDate(b)) - new Date(getTaskDate(a));
                          if (dateDiff !== 0) return dateDiff;

                          return getTaskMinutes(b) - getTaskMinutes(a);
                        })
                        .map((task, index) => (
                          <div className="monthly-details-row" key={task.id || index}>
                            <div>{getTaskDate(task) || "N/A"}</div>

                            <div className="monthly-task-name-block">
                              <strong>{getTaskTitle(task)}</strong>
                              <p>{getTaskDescription(task) || "No description"}</p>
                            </div>

                            <div>
                              <span
                                className={`monthly-category-pill ${getCategoryClass(
                                  getTaskCategory(task)
                                )}`}
                              >
                                {getTaskCategory(task)}
                              </span>
                            </div>

                            <div>{formatHoursCard(getTaskMinutes(task))}</div>

                            <div>
                              <span
                                className={`monthly-status-pill ${getStatusClass(
                                  getTaskStatus(task)
                                )}`}
                              >
                                {getTaskStatus(task)}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="monthly-task-empty">
              <h3>No tasks found</h3>
              <p>No monthly task data is available for this month.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default MonthlyTask;