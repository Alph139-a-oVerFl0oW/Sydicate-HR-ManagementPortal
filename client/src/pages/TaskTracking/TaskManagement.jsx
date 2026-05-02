import "./TaskManagement.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineUsers,
  HiOutlineCalendarDays,
  HiOutlineClock,
} from "react-icons/hi2";

const STATUS_OPTIONS = [
  "Issued",
  "Not Started",
  "Bidded",
  "Processing",
  "Completed",
  "Overdue",
  "Cancelled",
];

const CATEGORY_OPTIONS = [
  "Operation",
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
];

const PRIORITY_OPTIONS = ["Low", "Medium", "High", "Urgent"];

function TaskManagement() {
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [viewProject, setViewProject] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [dateFilter, setDateFilter] = useState("No Date Filter");
  const [selectedDate, setSelectedDate] = useState("");

  const [form, setForm] = useState({
    tenderId: "",
    description: "",
    category: "Operation",
    priority: "Medium",
    status: "Not Started",
    startDate: "",
    endDate: "",
    budget: "",
    credit: "",
    security: "",
    currency: "",
    assigned: [],
    notes: "",
  });

  useEffect(() => {
    try {
      const savedProjects = JSON.parse(localStorage.getItem("tasks")) || [];
      const savedEmployees = JSON.parse(localStorage.getItem("employees")) || [];

      setProjects(Array.isArray(savedProjects) ? savedProjects : []);
      setEmployees(Array.isArray(savedEmployees) ? savedEmployees : []);
    } catch {
      setProjects([]);
      setEmployees([]);
    }
  }, []);

  const saveProjects = (updatedProjects) => {
    setProjects(updatedProjects);
    localStorage.setItem("tasks", JSON.stringify(updatedProjects));
  };

  const calculateDaysLeft = (endDate) => {
    if (!endDate) return "No end date";

    const today = new Date();
    const end = new Date(endDate);

    today.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diff = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

    if (diff > 0) return `${diff} day(s) left`;
    if (diff === 0) return "Due today";
    return "Overdue";
  };

  const getAssignedEmployees = (assignedIds) => {
    if (!Array.isArray(assignedIds) || assignedIds.length === 0) return [];

    return assignedIds
      .map((employeeId) =>
        employees.find((emp) => String(emp.id || emp._id) === String(employeeId))
      )
      .filter(Boolean);
  };

  const getAssignedNames = (assignedIds) => {
    const assignedEmployees = getAssignedEmployees(assignedIds);

    if (assignedEmployees.length === 0) return "No employee assigned";

    return assignedEmployees.map((employee) => employee.name).join(", ");
  };

  const getInitials = (name) => {
    if (!name) return "NA";

    return name
      .split(" ")
      .map((part) => part.charAt(0))
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const filteredProjects = useMemo(() => {
    let result = [...projects];

    if (search.trim()) {
      const searchValue = search.trim().toLowerCase();

      result = result.filter((project) => {
        const assignedNames = getAssignedNames(project.assigned).toLowerCase();

        return (
          String(project.description || "").toLowerCase().includes(searchValue) ||
          String(project.tenderId || "").toLowerCase().includes(searchValue) ||
          String(project.category || "").toLowerCase().includes(searchValue) ||
          assignedNames.includes(searchValue)
        );
      });
    }

    if (statusFilter !== "All Status") {
      result = result.filter((project) => project.status === statusFilter);
    }

    if (selectedDate && dateFilter === "By Start Date") {
      result = result.filter(
        (project) =>
          project.startDate &&
          new Date(project.startDate) >= new Date(selectedDate)
      );
    }

    if (selectedDate && dateFilter === "By End Date") {
      result = result.filter(
        (project) =>
          project.endDate &&
          new Date(project.endDate) <= new Date(selectedDate)
      );
    }

    if (dateFilter === "By Start Date") {
      result.sort(
        (a, b) =>
          new Date(a.startDate || "9999-12-31") -
          new Date(b.startDate || "9999-12-31")
      );
    }

    if (dateFilter === "By End Date") {
      result.sort(
        (a, b) =>
          new Date(a.endDate || "9999-12-31") -
          new Date(b.endDate || "9999-12-31")
      );
    }

    return result;
  }, [projects, employees, search, statusFilter, dateFilter, selectedDate]);

  const resetForm = () => {
    setForm({
      tenderId: "",
      description: "",
      category: "Operation",
      priority: "Medium",
      status: "Not Started",
      startDate: "",
      endDate: "",
      budget: "",
      credit: "",
      security: "",
      currency: "",
      assigned: [],
      notes: "",
    });
  };

  const openCreateModal = () => {
    resetForm();
    setEditingProject(null);
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!form.description.trim()) {
      alert("Please enter project description.");
      return;
    }

    const projectData = {
      id: editingProject ? editingProject.id : Date.now(),
      ...form,
    };

    const updatedProjects = editingProject
      ? projects.map((project) =>
          project.id === editingProject.id ? projectData : project
        )
      : [projectData, ...projects];

    saveProjects(updatedProjects);
    setEditingProject(null);
    setShowModal(false);
    resetForm();
  };

  const handleEdit = (project) => {
    setEditingProject(project);

    setForm({
      tenderId: project.tenderId || "",
      description: project.description || "",
      category: project.category || "Operation",
      priority: project.priority || "Medium",
      status: project.status || "Not Started",
      startDate: project.startDate || "",
      endDate: project.endDate || "",
      budget: project.budget || "",
      credit: project.credit || "",
      security: project.security || "",
      currency: project.currency || "",
      assigned: Array.isArray(project.assigned) ? project.assigned : [],
      notes: project.notes || "",
    });

    setShowModal(true);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm("Delete this project?");
    if (!confirmed) return;

    saveProjects(projects.filter((project) => project.id !== id));
  };

  const handleStatusChange = (projectId, newStatus) => {
    const updatedProjects = projects.map((project) =>
      project.id === projectId ? { ...project, status: newStatus } : project
    );

    saveProjects(updatedProjects);
  };

  const toggleAssign = (employeeId) => {
    setForm((prev) => ({
      ...prev,
      assigned: prev.assigned.includes(employeeId)
        ? prev.assigned.filter((id) => id !== employeeId)
        : [...prev.assigned, employeeId],
    }));
  };

  return (
    <div className="project-page">
      <Sidebar />

      <main className="project-main">
        <div className="project-header">
          <div>
            <h1>Organizational Projects</h1>
            <p>Company project &amp; tender tracking</p>
          </div>

          <button className="new-project-btn" onClick={openCreateModal}>
            <HiOutlinePlus size={20} />
            <span>New Project</span>
          </button>
        </div>

        <div className="project-toolbar">
          <input
            type="text"
            placeholder="Search by description, ID, assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            {STATUS_OPTIONS.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>

          <select
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setSelectedDate("");
            }}
          >
            <option>No Date Filter</option>
            <option>By Start Date</option>
            <option>By End Date</option>
          </select>

          {dateFilter !== "No Date Filter" && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          )}

          <span>{filteredProjects.length} project(s)</span>
        </div>

        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
            <div className="project-card" key={project.id}>
              <div className="project-card-left">
                <div className="project-badges">
                  {project.tenderId && (
                    <span className="project-badge id">{project.tenderId}</span>
                  )}
                  <span className="project-badge status">{project.status}</span>
                  <span className="project-badge priority">{project.priority}</span>
                  <span className="project-badge category">{project.category}</span>
                </div>

                <h3>{project.description}</h3>

                <p className="project-assignees">
                  <HiOutlineUsers size={17} />
                  {getAssignedNames(project.assigned)}
                </p>

                <div className="project-meta">
                  <span>
                    <HiOutlineCalendarDays size={17} />
                    Start: {project.startDate || "N/A"}
                  </span>

                  <span>
                    <HiOutlineCalendarDays size={17} />
                    End: {project.endDate || "N/A"}
                  </span>

                  <span>
                    Budget: {project.budget || "0"}{" "}
                    {project.currency ? project.currency : ""}
                  </span>
                </div>

                <span className="project-days">
                  <HiOutlineClock size={17} />
                  {calculateDaysLeft(project.endDate)}
                </span>
              </div>

              <div className="project-actions">
                <select
                  value={project.status}
                  onChange={(e) => handleStatusChange(project.id, e.target.value)}
                >
                  {STATUS_OPTIONS.map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </select>

                <button type="button" onClick={() => setViewProject(project)}>
                  <HiOutlineEye size={22} />
                </button>

                <button type="button" onClick={() => handleEdit(project)}>
                  <HiOutlinePencil size={22} />
                </button>

                <button type="button" onClick={() => handleDelete(project.id)}>
                  <HiOutlineTrash size={22} />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="project-empty">
            <div className="project-empty-icon">☑</div>
            <h3>No projects found</h3>
          </div>
        )}

        {showModal && (
          <div className="project-modal-overlay">
            <div className="project-modal">
              <div className="project-modal-header">
                <h2>{editingProject ? "Edit Project" : "Create New Project"}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingProject(null);
                    resetForm();
                  }}
                >
                  <HiOutlineXMark size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="project-form-grid">
                  <div className="project-form-group">
                    <label>Tender ID</label>
                    <input
                      type="text"
                      placeholder="e.g. TND-2024-001"
                      value={form.tenderId}
                      onChange={(e) =>
                        setForm({ ...form, tenderId: e.target.value })
                      }
                    />
                  </div>

                  <div className="project-form-group">
                    <label>Category</label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value })
                      }
                    >
                      {CATEGORY_OPTIONS.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="project-form-group">
                  <label>Task Description *</label>
                  <textarea
                    placeholder="Describe the project..."
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                  ></textarea>
                </div>

                <div className="project-form-grid">
                  <div className="project-form-group">
                    <label>Priority</label>
                    <select
                      value={form.priority}
                      onChange={(e) =>
                        setForm({ ...form, priority: e.target.value })
                      }
                    >
                      {PRIORITY_OPTIONS.map((priority) => (
                        <option key={priority}>{priority}</option>
                      ))}
                    </select>
                  </div>

                  <div className="project-form-group">
                    <label>Status</label>
                    <select
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="project-form-grid">
                  <div className="project-form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) =>
                        setForm({ ...form, startDate: e.target.value })
                      }
                    />
                  </div>

                  <div className="project-form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={form.endDate}
                      onChange={(e) =>
                        setForm({ ...form, endDate: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="project-form-grid three">
                  <div className="project-form-group">
                    <label>Budget</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={form.budget}
                      onChange={(e) =>
                        setForm({ ...form, budget: e.target.value })
                      }
                    />
                  </div>

                  <div className="project-form-group">
                    <label>Credit Line</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={form.credit}
                      onChange={(e) =>
                        setForm({ ...form, credit: e.target.value })
                      }
                    />
                  </div>

                  <div className="project-form-group">
                    <label>T. Security</label>
                    <input
                      type="number"
                      placeholder="0"
                      value={form.security}
                      onChange={(e) =>
                        setForm({ ...form, security: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="project-form-group">
                  <label>Currency</label>
                  <input
                    type="text"
                    placeholder="Example: BDT, USD, EUR"
                    value={form.currency}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                  />
                </div>

                <div className="project-form-group">
                  <label>Assign To (select multiple)</label>

                  <div className="project-assign-box">
                    {employees.length > 0 ? (
                      employees.map((employee) => {
                        const employeeId = employee.id || employee._id;

                        return (
                          <label key={employeeId} className="project-assign-row">
                            <input
                              type="checkbox"
                              checked={form.assigned.includes(employeeId)}
                              onChange={() => toggleAssign(employeeId)}
                            />
                            <span>{employee.name}</span>
                            <small>{employee.department || "N/A"}</small>
                          </label>
                        );
                      })
                    ) : (
                      <p>No employees available.</p>
                    )}
                  </div>
                </div>

                <div className="project-form-group">
                  <label>Notes</label>
                  <textarea
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  ></textarea>
                </div>

                <button type="submit" className="project-submit-btn">
                  {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </form>
            </div>
          </div>
        )}

        {viewProject && (
          <div className="project-modal-overlay">
            <div className="project-details-modal">
              <div className="project-details-header">
                <div>
                  {viewProject.tenderId && (
                    <span className="project-badge id">{viewProject.tenderId}</span>
                  )}
                  <h2>Organizational Project Details</h2>
                </div>

                <button type="button" onClick={() => setViewProject(null)}>
                  <HiOutlineXMark size={26} />
                </button>
              </div>

              <div className="project-badges details">
                <span className="project-badge status">{viewProject.status}</span>
                <span className="project-badge priority">
                  {viewProject.priority} Priority
                </span>
                <span className="project-badge category">{viewProject.category}</span>
              </div>

              <section className="details-box description">
                <h4>DESCRIPTION</h4>
                <p>{viewProject.description}</p>
              </section>

              <div className="details-date-grid">
                <section className="details-box">
                  <h4>START DATE</h4>
                  <p>{viewProject.startDate || "N/A"}</p>
                </section>

                <section className="details-box">
                  <h4>END DATE</h4>
                  <p>{viewProject.endDate || "N/A"}</p>
                </section>
              </div>

              <div className="details-days-box">
                <HiOutlineClock size={24} />
                {calculateDaysLeft(viewProject.endDate).replace("left", "remaining")}
              </div>

              <section className="details-box">
                <h4>FINANCIALS</h4>

                <div className="details-finance-grid">
                  <div>
                    <span>Budget</span>
                    <p>
                      {viewProject.budget || "0"}{" "}
                      {viewProject.currency ? viewProject.currency : ""}
                    </p>
                  </div>

                  <div>
                    <span>Credit Line</span>
                    <p>
                      {viewProject.credit || "0"}{" "}
                      {viewProject.currency ? viewProject.currency : ""}
                    </p>
                  </div>

                  <div>
                    <span>T. Security</span>
                    <p>
                      {viewProject.security || "0"}{" "}
                      {viewProject.currency ? viewProject.currency : ""}
                    </p>
                  </div>
                </div>
              </section>

              <section className="details-box">
                <h4>ASSIGNED TEAM</h4>

                <div className="details-team">
                  {getAssignedEmployees(viewProject.assigned).length > 0 ? (
                    getAssignedEmployees(viewProject.assigned).map((employee) => (
                      <span key={employee.id || employee._id}>
                        <b>{getInitials(employee.name)}</b>
                        {employee.name}
                      </span>
                    ))
                  ) : (
                    <p>No employee assigned</p>
                  )}
                </div>
              </section>

              <section className="details-box">
                <h4>NOTES</h4>
                <p>{viewProject.notes || "N/A"}</p>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default TaskManagement;