import "./DailyTaskList.css";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useMemo, useState } from "react";
import { createNotification } from "../../api/notificationApi";
import {
  getEmployees,
} from "../../api/employeeApi";
import {
  getDailyTasks,
  createDailyTask,
  updateDailyTask,
  deleteDailyTask,
} from "../../api/dailyTaskApi";
import {
  HiOutlineArrowLeft,
  HiOutlineMagnifyingGlass,
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineUser,
} from "react-icons/hi2";

const TASK_STATUS_OPTIONS = ["Completed", "In Progress", "Pending"];

const TASK_CATEGORY_OPTIONS = [
  "Client Visit",
  "Operation",
  "Meeting",
  "Maintenance",
  "Engineering",
  "Safety",
  "Procurement",
  "Administration",
  "Construction",
  "Consulting",
  "Service",
  "Spare Parts Supply",
  "Mechanical",
  "Electrical",
  "Ask Quotation",
  "Reporting",
  "Development",
];





const formatDisplayDate = (dateString) => {
  if (!dateString) return "N/A";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const formatTime12 = (timeValue) => {
  if (!timeValue) return "—";

  const [hours, minutes] = timeValue.split(":");
  const date = new Date();
  date.setHours(Number(hours), Number(minutes), 0, 0);

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getMinutesBetween = (startTime, endTime) => {
  if (!startTime || !endTime) return 0;

  const [startHour, startMinute] = startTime.split(":").map(Number);
  const [endHour, endMinute] = endTime.split(":").map(Number);

  const startTotal = startHour * 60 + startMinute;
  const endTotal = endHour * 60 + endMinute;

  if (endTotal <= startTotal) return 0;

  return endTotal - startTotal;
};

const formatDuration = (minutes) => {
  if (!minutes || minutes <= 0) return "0 min";
  if (minutes < 60) return `${minutes} min`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (remainingMinutes === 0) return `${hours}h`;
  return `${hours}h ${remainingMinutes}m`;
};

const formatSpentTime = (minutes) => {
  if (!minutes || minutes <= 0) return "0m";

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${remainingMinutes}m`;
};

const getInitials = (name) => {
  if (!name) return "NA";

  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
};

function AdminDailyTaskList({
  employeeOnly = false,
  employeeId = null,
}) {
  const { currentUser } = useAuth();
  const canModifyTask = (task) => {
    return (
      String(task.added_by_user_id) ===
      String(currentUser?.id)
    );
  };
  const [employees, setEmployees] = useState([]);
  const [dailyTasks, setDailyTasks] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);

  const [overviewDate, setOverviewDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [detailDate, setDetailDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [detailSearch, setDetailSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: new Date().toISOString().slice(0, 10),
    startTime: "",
    endTime: "",
    category: "Operation",
    status: "Completed",
  });

   const loadData = async () => {
    let employeesData = [];

    try {
        employeesData =
        await getEmployees();

        const allEmployees =
          Array.isArray(employeesData)
            ? employeesData
            : [];

        const visibleEmployees =
          employeeOnly
            ? allEmployees.filter(
                (employee) =>
                  String(employee.id) ===
                  String(employeeId)
              )
            : allEmployees;

        setEmployees(
          visibleEmployees
        );

        if (selectedEmployeeId) {
        const stillExists =
            employeesData.some(
            (employee) =>
                String(employee.id) ===
                String(selectedEmployeeId)
            );

        if (!stillExists) {
            setSelectedEmployeeId(null);
        }
        }

    } catch (error) {
        console.error(
        "Failed to load employees:",
        error
        );

        setEmployees([]);
    }

    try {
        const tasksData =
        await getDailyTasks();

        setDailyTasks(
        Array.isArray(tasksData)
            ? tasksData
            : []
        );

    } catch (error) {
        console.error(
        "Failed to load daily tasks:",
        error
        );

        setDailyTasks([]);
    }
   };

  useEffect(() => {
    loadData();

    const handleStorage = () => loadData();
    const handleFocus = () => loadData();

    window.addEventListener("storage", handleStorage);
    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("focus", handleFocus);
    };
  }, [selectedEmployeeId]);


  const employeesWithStats = useMemo(() => {
    return employees.map((employee) => {
      const employeeId = String(employee.id || employee._id);

      const employeeTasks = dailyTasks.filter(
        (task) =>
          String(task.employee_id) === employeeId && task.task_date === overviewDate
      );

      const completedCount = employeeTasks.filter(
        (task) => task.status === "Completed"
      ).length;

      const totalMinutes = employeeTasks.reduce((sum, task) => {
        return sum + getMinutesBetween(task.start_time, task.end_time);
      }, 0);

      return {
        ...employee,
        employeeId,
        taskCount: employeeTasks.length,
        completedCount,
        totalMinutes,
      };
    });
  }, [employees, dailyTasks, overviewDate]);

  const totalTasksToday = useMemo(() => {
    return dailyTasks.filter((task) => task.task_date === overviewDate).length;
  }, [dailyTasks, overviewDate]);

  const totalCompletedToday = useMemo(() => {
    return dailyTasks.filter(
      (task) => task.task_date === overviewDate && task.status === "Completed"
    ).length;
  }, [dailyTasks, overviewDate]);

  const totalInProgressToday = useMemo(() => {
    return dailyTasks.filter(
      (task) => task.task_date === overviewDate && task.status === "In Progress"
    ).length;
  }, [dailyTasks, overviewDate]);

  const employeesActiveToday = useMemo(() => {
    const ids = new Set(
      dailyTasks
        .filter((task) => task.task_date === overviewDate)
        .map((task) => String(task.employee_id))
    );

    return ids.size;
  }, [dailyTasks, overviewDate]);

  const selectedEmployee = useMemo(() => {
    return employees.find(
      (employee) =>
        String(employee.id || employee._id) === String(selectedEmployeeId)
    );
  }, [employees, selectedEmployeeId]);

  const selectedEmployeeTasks = useMemo(() => {
    if (!selectedEmployeeId) return [];

    return dailyTasks
      .filter(
        (task) =>
          String(task.employee_id) === String(selectedEmployeeId) &&
                task.task_date === detailDate
      )
      .filter((task) => {
        const searchValue = detailSearch.trim().toLowerCase();
        if (!searchValue) return true;

        return (
          String(task.title || "").toLowerCase().includes(searchValue) ||
          String(task.description || "").toLowerCase().includes(searchValue) ||
          String(task.category || "").toLowerCase().includes(searchValue) ||
          String(task.status || "").toLowerCase().includes(searchValue)
        );
      })
      .sort((a, b) => {
        if (!a.start_time && !b.start_time) return 0;
        if (!a.start_time) return 1;
        if (!b.start_time) return -1;
        return a.start_time.localeCompare(b.start_time);
      });
  }, [dailyTasks, selectedEmployeeId, detailDate, detailSearch]);

  const selectedEmployeeStats = useMemo(() => {
    const totalTasks = selectedEmployeeTasks.length;
    const completed = selectedEmployeeTasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const totalMinutes = selectedEmployeeTasks.reduce((sum, task) => {
    return (
        sum +
        (
        Number(task.duration_minutes) ||
        getMinutesBetween(
            task.start_time,
            task.end_time
        )
        )
    );
    }, 0);

    return {
      totalTasks,
      completed,
      totalMinutes,
    };
  }, [selectedEmployeeTasks]);

  const openAddTaskModal = () => {
    setEditingTask(null);
    setFormData({
      title: "",
      description: "",
      date: detailDate,
      startTime: "",
      endTime: "",
      category: "Operation",
      status: "Completed",
    });
    setShowModal(true);
  };

  const openEditTaskModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      date: task.task_date || detailDate,
      startTime: task.start_time || "",
      endTime: task.end_time || "",
      category: task.category || "Operation",
      status: task.status || "Completed",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEmployee) {
       alert("Please select an employee first.");
       return;
    }

    if (!formData.title.trim()) {
       alert("Please enter task title.");
       return;
    }

    if (!formData.date) {
       alert("Please select date.");
       return;
    }

    if (formData.startTime && formData.endTime) {
        const duration = getMinutesBetween(
          formData.startTime,
          formData.endTime
    );

    if (duration <= 0) {
      alert(
        "End time must be later than start time."
      );
      return;
    }
  }

  const employeeId = String(
    selectedEmployee.id ||
      selectedEmployee._id
  );

  const taskPayload = {
    employee_id: employeeId,
    added_by_user_id: currentUser?.id || null,
    title: formData.title.trim(),
    description: formData.description.trim(),
    category: formData.category,
    status: formData.status,
    task_date: formData.date,
    start_time: formData.startTime,
    end_time: formData.endTime,
    duration_minutes: getMinutesBetween(
      formData.startTime,
      formData.endTime
    ),
  };
  const recipientRole =
  currentUser?.role === "admin"
    ? "employee"
    : "admin";

    try {

      if (editingTask) {
        await updateDailyTask(
          editingTask.id,
          taskPayload
        );

      await createNotification({
        title: "Daily Task Updated",
        message: `${currentUser?.name || "User"} updated task: ${formData.title}`,
        type: "daily_task",
        recipient_role: recipientRole,
        actor_user_id: currentUser?.id || null,
        target_employee_id: employeeId,
      });
      } else {
        await createDailyTask(taskPayload);

      await createNotification({
        title: "New Daily Task Added",
        message: `${currentUser?.name || "User"} added task: ${formData.title}`,
        type: "daily_task",
        recipient_role: recipientRole,
        actor_user_id: currentUser?.id || null,
        target_employee_id: employeeId,
      });
      }

      await loadData();

    closeModal();

    } catch (error) {

    console.error(error);

    alert("Failed to save task.");

    }

  };

  const handleDeleteTask = async (
    taskId
    ) => {

    const confirmed =
        window.confirm(
        "Delete this task?"
        );

    if (!confirmed) return;

    try {

        await deleteDailyTask(taskId);
        await createNotification({
          title: "Daily Task Deleted",
          message: `${currentUser?.name || "User"} deleted a daily task`,
          type: "daily_task",
          recipient_role:
            currentUser?.role === "admin"
              ? "employee"
              : "admin",
          actor_user_id: currentUser?.id || null,
        });
        await loadData();

    } catch (error) {

        console.error(error);

        alert("Failed to delete task.");

    }
  };

  if (selectedEmployee) {
    return (
      <div className="daily-task-page">
        <Sidebar />

        <main className="daily-task-main">
          <div className="daily-task-detail-header">
            <button
              type="button"
              className="daily-task-back-btn"
              onClick={() => {
                setSelectedEmployeeId(null);
                setDetailSearch("");
              }}
            >
              <HiOutlineArrowLeft size={20} />
            </button>

            <div className="daily-task-employee-avatar">
              {getInitials(selectedEmployee.name)}
            </div>

            <div className="daily-task-employee-title">
              <h1>{selectedEmployee.name}</h1>
              <p>
                {formatDisplayDate(detailDate)} · {selectedEmployeeStats.totalTasks} task(s)
                today
              </p>
            </div>

            <button className="daily-task-add-btn" onClick={openAddTaskModal}>
              <HiOutlinePlus size={16} />
              <span>Add Task</span>
            </button>
          </div>

          <div className="daily-task-search-row">
            <div className="daily-task-search">
              <HiOutlineMagnifyingGlass
                size={18}
                className="daily-task-search-icon"
              />
              <input
                type="text"
                placeholder="Search tasks..."
                value={detailSearch}
                onChange={(e) => setDetailSearch(e.target.value)}
              />
            </div>

            <div className="daily-task-date-filter">
              <HiOutlineCalendarDays size={16} />
              <input
                type="date"
                value={detailDate}
                onChange={(e) => setDetailDate(e.target.value)}
              />
            </div>
          </div>

          <div className="daily-task-summary-grid detail">
            <div className="daily-task-summary-card">
              <h3>{selectedEmployeeStats.totalTasks}</h3>
              <p>Total Tasks</p>
            </div>

            <div className="daily-task-summary-card green">
              <h3>{selectedEmployeeStats.completed}</h3>
              <p>Completed</p>
            </div>

            <div className="daily-task-summary-card orange">
              <h3>{formatSpentTime(selectedEmployeeStats.totalMinutes)}</h3>
              <p>Total Time Spent</p>
            </div>
          </div>

          {selectedEmployeeTasks.length > 0 ? (
            <div className="daily-task-detail-list">
              {selectedEmployeeTasks.map((task, index) => {
                    const durationMinutes =
                    Number(task.duration_minutes) ||
                    getMinutesBetween(
                        task.start_time,
                        task.end_time
                    );
                return (
                  <div key={task.id} className="daily-task-detail-card">
                    <div className="daily-task-time-col">
                      <span>{task.start_time ? formatTime12(task.start_time) : "—"}</span>
                      <div className="daily-task-time-line"></div>
                      <span>{task.end_time ? formatTime12(task.end_time) : "—"}</span>
                      <small>{formatDuration(durationMinutes)}</small>
                    </div>

                    <div className="daily-task-content-col">
                      <div className="daily-task-content-top">
                        <span className="daily-task-number">#{index + 1}</span>
                        <h3>{task.title}</h3>

                        <span
                          className={`daily-task-tag status ${
                            task.status === "Completed"
                              ? "status-completed"
                              : task.status === "In Progress"
                              ? "status-progress"
                              : "status-pending"
                          }`}
                        >
                          {task.status}
                        </span>

                        <span className="daily-task-tag category">
                          {task.category}
                        </span>
                      </div>

                      <p className="daily-task-description">
                        {task.description || "No description"}
                      </p>
                      <div
                        className={`daily-task-added-by ${
                          !canModifyTask(task)
                            ? "other-user"
                            : ""
                        }`}
                      >
                        <HiOutlineUser size={14} />
                        <span>
                          Added by{" "}
                          {task.users?.name || "Unknown user"}
                        </span>
                      </div>
                    </div>
                      <div className="daily-task-actions">
                        {canModifyTask(task) && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditTaskModal(task)}
                              title="Edit"
                            >
                              <HiOutlinePencil size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteTask(task.id)}
                              title="Delete"
                            >
                              <HiOutlineTrash size={17} />
                            </button>
                          </>
                        )}
                      </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="daily-task-empty">
              <div className="daily-task-empty-icon">📋</div>
              <h3>No tasks logged yet</h3>
              <p>
                Click "Add Task" to log a task for {selectedEmployee.name}.
              </p>
            </div>
          )}

          {showModal && (
            <div className="daily-task-modal-overlay">
              <div className="daily-task-modal">
                <div className="daily-task-modal-header">
                  <h2>
                    {editingTask ? "Edit Task" : "Add Task"} —
                    <span> {selectedEmployee.name}</span>
                  </h2>

                  <button type="button" onClick={closeModal}>
                    <HiOutlineXMark size={22} />
                  </button>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className="daily-task-form-group">
                    <label>Employee</label>
                    <input type="text" value={selectedEmployee.name} disabled />
                  </div>

                  <div className="daily-task-form-group">
                    <label>Task Title *</label>
                    <input
                      type="text"
                      placeholder="What was accomplished?"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                    />
                  </div>

                  <div className="daily-task-form-group">
                    <label>Description</label>
                    <textarea
                      placeholder="Detailed notes..."
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                      }
                    ></textarea>
                  </div>

                  <div className="daily-task-form-grid three">
                    <div className="daily-task-form-group">
                      <label>Date *</label>
                      <input
                        type="date"
                        value={formData.date}
                        onChange={(e) =>
                          setFormData({ ...formData, date: e.target.value })
                        }
                      />
                    </div>

                    <div className="daily-task-form-group">
                      <label>Start Time</label>
                      <input
                        type="time"
                        value={formData.startTime}
                        onChange={(e) =>
                          setFormData({ ...formData, startTime: e.target.value })
                        }
                      />
                    </div>

                    <div className="daily-task-form-group">
                      <label>End Time</label>
                      <input
                        type="time"
                        value={formData.endTime}
                        onChange={(e) =>
                          setFormData({ ...formData, endTime: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  {formData.startTime && formData.endTime && (
                    <div className="daily-task-duration-info">
                      <HiOutlineClock size={15} />
                      <span>
                        Duration:{" "}
                        {formatDuration(
                          getMinutesBetween(formData.startTime, formData.endTime)
                        )}
                      </span>
                    </div>
                  )}

                  <div className="daily-task-form-grid two">
                    <div className="daily-task-form-group">
                      <label>Category</label>
                      <select
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                      >
                        {TASK_CATEGORY_OPTIONS.map((category) => (
                          <option key={category}>{category}</option>
                        ))}
                      </select>
                    </div>

                    <div className="daily-task-form-group">
                      <label>Status</label>
                      <select
                        value={formData.status}
                        onChange={(e) =>
                          setFormData({ ...formData, status: e.target.value })
                        }
                      >
                        {TASK_STATUS_OPTIONS.map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button type="submit" className="daily-task-submit-btn">
                    {editingTask ? "Save Changes" : "Save Task"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="daily-task-page">
      <Sidebar />

      <main className="daily-task-main">
        <div className="daily-task-overview-header">
          <div>
            <h1>Daily Task List</h1>
            <p>
              {formatDisplayDate(overviewDate)} — Select an employee to view or add
              their tasks
            </p>
          </div>
        </div>

        <div className="daily-task-summary-grid">
          <div className="daily-task-summary-card">
            <h3>{totalTasksToday}</h3>
            <p>Total Tasks Today</p>
          </div>

          <div className="daily-task-summary-card green">
            <h3>{totalCompletedToday}</h3>
            <p>Completed</p>
          </div>

          <div className="daily-task-summary-card orange">
            <h3>{totalInProgressToday}</h3>
            <p>In Progress</p>
          </div>

          <div className="daily-task-summary-card">
            <h3>{employeesActiveToday}</h3>
            <p>Employees Active</p>
          </div>
        </div>

        <div className="daily-task-overview-toolbar">
          <div className="daily-task-date-filter">
            <HiOutlineCalendarDays size={16} />
            <input
              type="date"
              value={overviewDate}
              onChange={(e) => setOverviewDate(e.target.value)}
            />
          </div>
        </div>

        <div className="daily-task-employee-grid">
          {employeesWithStats.length > 0 ? (
            employeesWithStats.map((employee) => (
              <button
                key={employee.employeeId}
                type="button"
                className="daily-task-employee-card"
                onClick={() => {
                  setSelectedEmployeeId(employee.employeeId);
                  setDetailDate(overviewDate);
                  setDetailSearch("");
                }}
              >
                <div className="daily-task-employee-top">
                  <div className="daily-task-employee-avatar">
                    {getInitials(employee.name)}
                  </div>

                  <div className="daily-task-employee-info">
                    <h3>{employee.name}</h3>
                    <p>{employee.department || "N/A"}</p>
                  </div>
                </div>

                <div className="daily-task-card-stats">
                  <div className="daily-task-card-stat">
                    <strong>{employee.taskCount}</strong>
                    <span>TASKS TODAY</span>
                  </div>

                  <div className="daily-task-card-stat green">
                    <strong>{employee.completedCount}</strong>
                    <span>COMPLETED</span>
                  </div>
                </div>

                <div className="daily-task-card-footer">
                  {employee.taskCount > 0
                    ? `Time spent: ${formatSpentTime(employee.totalMinutes)}`
                    : "No tasks logged yet today"}
                </div>
              </button>
            ))
          ) : (
            <div className="daily-task-empty employees">
              <div className="daily-task-empty-icon">👤</div>
              <h3>No employees found</h3>
              <p>Add employees first from the Employees page.</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default AdminDailyTaskList;