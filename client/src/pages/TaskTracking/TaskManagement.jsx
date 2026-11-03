import "./TaskManagement.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import * as XLSX from "xlsx";
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../../api/projectApi";
import { getEmployees } from "../../api/employeeApi";
import { createNotification } from "../../api/notificationApi";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlineXMark,
  HiOutlineUsers,
  HiOutlineCalendarDays,
  HiOutlineClock,
  HiOutlineArrowDownTray,
  HiOutlineArrowUpTray,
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
  const { currentUser } = useAuth();

  const isAdmin = currentUser?.role === "admin";
  const recipientRole =
  currentUser?.role === "admin"
    ? "employee"
    : "admin";

  const currentEmployeeId = currentUser?.employee_id;
  const importInputRef = useRef(null);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showImportModal, setShowImportModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [selectedImportFile, setSelectedImportFile] = useState(null);
  const fetchProjects = async () => {

    try {

      const projectData = await getProjects();

            setProjects(
        projectData.map(normalizeProject)
      );

      const employeeData = await getEmployees();

      setEmployees(employeeData);

    } catch (error) {

      console.log(error);
    }
  };
    const normalizeProject = (project) => {
    return {
      id: project.id,

      tenderId:
        project.tenderId ||
        project.tender_id ||
        "",

      description:
        project.description || "",

      category:
        project.category || "Operation",

      priority:
        project.priority || "Medium",

      status:
        project.status || "Not Started",

      startDate:
        project.startDate ||
        project.start_date ||
        "",

      endDate:
        project.endDate ||
        project.end_date ||
        "",

      budget:
        project.budget || "",

      credit:
        project.credit || "",

      security:
        project.security || "",

      currency:
        project.currency || "",

      assigned:
        project.assigned || [],

      notes:
        project.notes || "",
      updatedByUserId:
        project.updated_by_user_id || "",

      updatedAt:
        project.updated_at || "",

      modifiedByName:
        project.modified_by?.name || "",
    };
  };
  useEffect(() => {

    fetchProjects();

  }, []);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [viewProject, setViewProject] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [dateFilter, setDateFilter] = useState("No Date Filter");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedYear, setSelectedYear] = useState(
    String(new Date().getFullYear())
  );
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
  const formatModifiedTime = (dateValue) => {
    if (!dateValue) return "";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };
  const buildProjectExportRows = (projectList) => {
    return projectList.map((project, index) => ({
      SL: index + 1,
      "Tender ID": project.tenderId || "",
      Description: project.description || "",
      Category: project.category || "",
      Priority: project.priority || "",
      Status: project.status || "",
      "Start Date": project.startDate || "",
      "End Date": project.endDate || "",
      Budget: project.budget || "",
      Credit: project.credit || "",
      "T. Security": project.security || "",
      Currency: project.currency || "",
      "Assigned Employees": getAssignedNames(project.assigned),
      Notes: project.notes || "",
      "Last Modified By": project.modifiedByName || "",
      "Last Modified At": project.updatedAt
        ? formatModifiedTime(project.updatedAt)
        : "",
    }));
  };

  const exportProjectsToExcel = (projectList, fileName) => {
    if (!projectList || projectList.length === 0) {
      alert("No projects available to export.");
      return;
    }

    const rows = buildProjectExportRows(projectList);

    const worksheet = XLSX.utils.json_to_sheet(rows);

    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 14 },
      { wch: 65 },
      { wch: 18 },
      { wch: 12 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 14 },
      { wch: 10 },
      { wch: 35 },
      { wch: 35 },
      { wch: 22 },
      { wch: 28 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Projects"
    );

    XLSX.writeFile(workbook, fileName);
  };

  const handleExportProjects = () => {
    let fileName = "organizational-projects.xlsx";

    if (statusFilter !== "All Status") {
      fileName = `projects-status-${statusFilter}.xlsx`;
    }

    if (dateFilter === "By Start Date" && selectedDate) {
      fileName =
        statusFilter !== "All Status"
          ? `projects-${statusFilter}-start-date-${selectedDate}.xlsx`
          : `projects-start-date-${selectedDate}.xlsx`;
    }

    if (dateFilter === "By End Date" && selectedDate) {
      fileName =
        statusFilter !== "All Status"
          ? `projects-${statusFilter}-end-date-${selectedDate}.xlsx`
          : `projects-end-date-${selectedDate}.xlsx`;
    }

    if (dateFilter === "Yearly" && selectedYear) {
      fileName =
        statusFilter !== "All Status"
          ? `projects-${statusFilter}-year-${selectedYear}.xlsx`
          : `projects-year-${selectedYear}.xlsx`;
    }

    exportProjectsToExcel(filteredProjects, fileName);
  };
  const normalizeImportColumn = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\*/g, "")
    .replace(/\./g, "")
    .replace(/_/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ");
  };

  const normalizeProjectDescription = (value) => {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  };
  const normalizeImportDate = (value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    if (value instanceof Date) {
      return value.toISOString().slice(0, 10);
    }

    if (typeof value === "number") {
      const parsedDate = XLSX.SSF.parse_date_code(value);

      if (!parsedDate) return null;

      const year = parsedDate.y;
      const month = String(parsedDate.m).padStart(2, "0");
      const day = String(parsedDate.d).padStart(2, "0");

      return `${year}-${month}-${day}`;
    }

    const rawValue = String(value).trim();

    if (!rawValue) return null;

    const date = new Date(rawValue);

    if (!Number.isNaN(date.getTime())) {
      return date.toISOString().slice(0, 10);
    }

    return null;
  };

  const normalizeImportNumber = (value) => {
    if (value === null || value === undefined || value === "") {
      return null;
    }

    const rawValue = String(value)
      .trim()
      .toLowerCase()
      .replace(/,/g, "");

    if (!rawValue) return null;

    const numberMatch = rawValue.match(/[\d.]+/);

    if (!numberMatch) return null;

    const baseNumber = Number(numberMatch[0]);

    if (Number.isNaN(baseNumber)) return null;

    if (rawValue.includes("lac") || rawValue.includes("lakh")) {
      return baseNumber * 100000;
    }

    if (rawValue.includes("crore")) {
      return baseNumber * 10000000;
    }

    return baseNumber;
  };

  const getEmployeeIdsFromImport = (value) => {
    if (!value) return [];

    const names = String(value)
      .split(",")
      .map((name) => name.trim().toLowerCase())
      .filter(Boolean);

    return employees
      .filter((employee) =>
        names.includes(String(employee.name || "").toLowerCase())
      )
      .map((employee) => employee.id || employee._id);
  };

  const getImportValue = (row, columnMap, acceptedNames) => {
    const foundKey = acceptedNames.find(
      (name) => columnMap[normalizeImportColumn(name)]
    );

    if (!foundKey) return "";

    return row[columnMap[normalizeImportColumn(foundKey)]];
  };

  const buildProjectPayloadFromImportRow = (row, columnMap) => {
    const description = getImportValue(row, columnMap, [
      "Task Description",
      "Description",
      "Project Description",
    ]);

    return {
      tender_id: String(
        getImportValue(row, columnMap, [
          "Tender ID",
          "Tender",
          "Tender No",
          "Tender Number",
        ]) || ""
      ).trim() || null,

      description: String(description || "").trim(),

      category:
        String(
          getImportValue(row, columnMap, [
            "Category",
          ]) || ""
        ).trim() || "Operation",

      priority:
        String(
          getImportValue(row, columnMap, [
            "Priority",
          ]) || ""
        ).trim() || "Medium",

      status:
        String(
          getImportValue(row, columnMap, [
            "Status",
          ]) || ""
        ).trim() || "Not Started",

      start_date: normalizeImportDate(
        getImportValue(row, columnMap, [
          "Start Date",
        ])
      ),

      end_date: normalizeImportDate(
        getImportValue(row, columnMap, [
          "End Date",
        ])
      ),

      budget: normalizeImportNumber(
        getImportValue(row, columnMap, [
          "Budget",
        ])
      ),

      credit: normalizeImportNumber(
        getImportValue(row, columnMap, [
          "Credit Line",
          "Credit",
        ])
      ),

      security: normalizeImportNumber(
        getImportValue(row, columnMap, [
          "T. Security",
          "T Security",
          "Security",
        ])
      ),

      currency: String(
        getImportValue(row, columnMap, [
          "Currency",
        ]) || ""
      ).trim() || null,

      assigned: getEmployeeIdsFromImport(
        getImportValue(row, columnMap, [
          "Assigned Employees",
          "Assigned Team",
          "Assign To",
          "Assigned",
        ])
      ),

      notes: String(
        getImportValue(row, columnMap, [
          "Notes",
        ]) || ""
      ).trim() || null,

      updated_by_user_id: currentUser?.id || null,
      updated_at: new Date().toISOString(),
    };
  };

  const handleImportProjects = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const fileName = file.name.toLowerCase();

    const isValidFile =
      fileName.endsWith(".xlsx") ||
      fileName.endsWith(".csv");

    if (!isValidFile) {
      alert("Only .xlsx and .csv files are allowed.");
      return;
    }

    try {
      const fileBuffer = await file.arrayBuffer();

      const workbook = XLSX.read(fileBuffer, {
        type: "array",
        cellDates: true,
      });

      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        alert("This file has no sheets.");
        return;
      }

      const worksheet = workbook.Sheets[firstSheetName];

      const rows = XLSX.utils.sheet_to_json(worksheet, {
        defval: "",
      });

      if (rows.length === 0) {
        alert("This file has no project data.");
        return;
      }

      const originalColumns = Object.keys(rows[0]);

      const columnMap = originalColumns.reduce((acc, columnName) => {
        acc[normalizeImportColumn(columnName)] = columnName;
        return acc;
      }, {});

      const hasDescriptionColumn =
        columnMap[normalizeImportColumn("Task Description")] ||
        columnMap[normalizeImportColumn("Description")] ||
        columnMap[normalizeImportColumn("Project Description")];

      if (!hasDescriptionColumn) {
        alert(
          "Import failed. Required column missing: Task Description."
        );
        return;
      }

      const existingDescriptions = new Set(
        projects.map((project) =>
          normalizeProjectDescription(project.description)
        )
      );

      const fileDescriptions = new Set();

      let skippedDuplicateCount = 0;

      const payloads = rows
        .map((row) =>
          buildProjectPayloadFromImportRow(row, columnMap)
        )
        .filter((payload) => {
          const descriptionKey = normalizeProjectDescription(
            payload.description
          );

          if (!descriptionKey) {
            return false;
          }

          if (
            existingDescriptions.has(descriptionKey) ||
            fileDescriptions.has(descriptionKey)
          ) {
            skippedDuplicateCount += 1;
            return false;
          }

          fileDescriptions.add(descriptionKey);
          return true;
        });

      if (payloads.length === 0) {
        alert(
          skippedDuplicateCount > 0
            ? "Import skipped. All rows already exist or are duplicate."
            : "Import failed. No rows have Task Description data."
        );
        return;
      }

      let successCount = 0;
      let failedCount = 0;

      for (const payload of payloads) {
        try {
          await createProject(payload);
          successCount += 1;
        } catch (error) {
          console.log("FAILED IMPORT ROW:", payload, error);
          failedCount += 1;
        }
      }

      await fetchProjects();

      if (failedCount > 0 || skippedDuplicateCount > 0) {
        alert(
          `${successCount} project(s) imported successfully. ${skippedDuplicateCount} duplicate row(s) skipped. ${failedCount} row(s) failed.`
        );
      } else {
        alert(`${successCount} project(s) imported successfully.`);
      }
    } catch (error) {
      console.log("IMPORT PROJECT ERROR:", error);

      const serverMessage =
        error?.response?.data?.message ||
        error?.response?.data ||
        error?.message;

      alert(
        serverMessage
          ? `Import failed: ${serverMessage}`
          : "Import failed. Please check the file format and column names."
      );
    }
  };

  const openImportModal = () => {
    setShowImportModal(true);
    setSelectedImportFile(null);
    setDragActive(false);
  };

  const closeImportModal = () => {
    setShowImportModal(false);
    setSelectedImportFile(null);
    setDragActive(false);

    if (importInputRef.current) {
      importInputRef.current.value = "";
    }
  };

  const handleImportFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedImportFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setSelectedImportFile(file);
  };

  const submitImportFile = async () => {
    if (!selectedImportFile) {
      alert("Please select a .xlsx or .csv file first.");
      return;
    }

    const fakeEvent = {
      target: {
        files: [selectedImportFile],
        value: "",
      },
    };

    await handleImportProjects(fakeEvent);
    closeImportModal();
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

  const getProjectAssignedIds = (project) => {
    return Array.isArray(project.assigned)
      ? project.assigned.map(String)
      : [];
  };

  const canAccessProject = (project) => {
    if (isAdmin) return true;

    if (!currentEmployeeId) return false;

    return getProjectAssignedIds(project).includes(
      String(currentEmployeeId)
    );
  };
  const canModifyProject = (project) => {
  if (isAdmin) return true;

  if (!currentEmployeeId) return false;

  return getProjectAssignedIds(project).includes(
    String(currentEmployeeId)
  );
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
    let result = projects.filter((project) =>
      canAccessProject(project)
    );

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
      result = result.filter(
        (project) => project.status === statusFilter
      );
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

    if (dateFilter === "Yearly" && selectedYear) {
      result = result.filter((project) => {
        const startYear = project.startDate
          ? String(new Date(project.startDate).getFullYear())
          : "";

        const endYear = project.endDate
          ? String(new Date(project.endDate).getFullYear())
          : "";

        return (
          startYear === String(selectedYear) ||
          endYear === String(selectedYear)
        );
      });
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

    if (dateFilter === "Yearly") {
      result.sort(
        (a, b) =>
          new Date(a.startDate || a.endDate || "9999-12-31") -
          new Date(b.startDate || b.endDate || "9999-12-31")
      );
    }

    return result;
  }, [
    projects,
    employees,
    search,
    statusFilter,
    dateFilter,
    selectedDate,
    selectedYear,
    isAdmin,
    currentEmployeeId,
  ]);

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

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!form.description.trim()) {

      alert("Please enter project description.");

      return;
    }

    const payload = {

      tender_id: form.tenderId,

      description: form.description,

      category: form.category,

      priority: form.priority,

      status: form.status,

      start_date: form.startDate,

      end_date: form.endDate,

      budget: form.budget,

      credit: form.credit,

      security: form.security,

      currency: form.currency,

      assigned: form.assigned,

      notes: form.notes,
      updated_by_user_id: currentUser?.id || null,
      updated_at: new Date().toISOString(),
    };

    try {

        if (editingProject) {
          await updateProject(
            editingProject.id,
            payload
          );

          await createNotification({
            title: "Project Updated",
            message: `${currentUser?.name || "User"} updated project: ${form.description}`,
            type: "project",
            recipient_role: recipientRole,
            actor_user_id: currentUser?.id || null,
          });
        } else {
          await createProject(payload);

          await createNotification({
            title: "New Project Added",
            message: `${currentUser?.name || "User"} added project: ${form.description}`,
            type: "project",
            recipient_role: recipientRole,
            actor_user_id: currentUser?.id || null,
          });
        }

      fetchProjects();

      setEditingProject(null);

      setShowModal(false);

      resetForm();

    } catch (error) {

      console.log(error);

      alert("Failed to save project");
    }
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

  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Delete this project?"
    );

    if (!confirmed) return;

    try {

      await deleteProject(id);
      const deletedProject = projects.find(
        (project) => String(project.id) === String(id)
      );

      await deleteProject(id);

      await createNotification({
        title: "Project Deleted",
        message: `${currentUser?.name || "User"} deleted project: ${
          deletedProject?.description || "Unknown project"
        }`,
        type: "project",
        recipient_role: recipientRole,
        actor_user_id: currentUser?.id || null,
      });
      fetchProjects();

    } catch (error) {

      console.log(error);

      alert("Failed to delete project");
    }
  };

  const handleStatusChange = async (
    projectId,
    newStatus
  ) => {
    const project = projects.find(
      (item) =>
        String(item.id) === String(projectId)
    );

    if (!project || !canModifyProject(project)) {
      alert("You do not have permission to update this project.");
      return;
    }

    try {
        await updateProject(projectId, {
          status: newStatus,
          updated_by_user_id: currentUser?.id || null,
          updated_at: new Date().toISOString(),
        });

        await createNotification({
          title: "Project Status Updated",
          message: `${currentUser?.name || "User"} changed project status to ${newStatus}: ${project.description}`,
          type: "project",
          recipient_role: recipientRole,
          actor_user_id: currentUser?.id || null,
        });

        fetchProjects();
    } catch (error) {
      console.log(error);
      alert("Failed to update status");
    }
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
        <div className="project-header-actions">
          {isAdmin && (
            <>
              <input
                ref={importInputRef}
                type="file"
                accept=".xlsx,.csv"
                onChange={handleImportFileChange}
                style={{ display: "none" }}
              />

              <button
                type="button"
                className="project-import-btn"
                onClick={openImportModal}
              >
                <HiOutlineArrowUpTray size={20} />
                <span>Import</span>
              </button>
            </>
          )}

          <button
            type="button"
            className="project-export-btn"
            onClick={handleExportProjects}
          >
            <HiOutlineArrowDownTray size={20} />
            <span>Export</span>
          </button>

          {isAdmin && (
            <button
              type="button"
              className="new-project-btn"
              onClick={openCreateModal}
            >
              <HiOutlinePlus size={20} />
              <span>New Project</span>
            </button>
          )}
        </div>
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
            <option>Yearly</option>
          </select>

          {dateFilter !== "No Date Filter" && dateFilter !== "Yearly" && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          )}


          {dateFilter === "Yearly" && (
            <input
              type="number"
              min="2000"
              max="2100"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              placeholder="Enter year"
            />
          )}
        <span>{filteredProjects.length} project(s)</span>
        </div>

        {filteredProjects.length > 0 ? (
          filteredProjects.map((project) => (
             <div
                  className="project-card"
                  key={project.id}
                  onClick={() => setViewProject(project)}
                >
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
                <div className="project-bottom-row">
                  <span className="project-days">
                    <HiOutlineClock size={17} />
                    {calculateDaysLeft(project.endDate)}
                  </span>

                  {project.modifiedByName && (
                    <span className="project-last-modified">
                      Last modified by {project.modifiedByName}
                      {project.updatedAt &&
                        ` at ${formatModifiedTime(project.updatedAt)}`}
                    </span>
                  )}
                </div>
              </div>

              <div
                    className="project-actions"
                    onClick={(e) => e.stopPropagation()}
                  >
                {canModifyProject(project) && (
                  <select
                    value={project.status}
                    onChange={(e) =>
                      handleStatusChange(
                        project.id,
                        e.target.value
                      )
                    }
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                )}

                <button
                  type="button"
                  onClick={() => setViewProject(project)}
                >
                  <HiOutlineEye size={22} />
                </button>

                {canModifyProject(project) && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEdit(project)}
                    >
                      <HiOutlinePencil size={22} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(project.id)}
                    >
                      <HiOutlineTrash size={22} />
                    </button>
                  </>
                )}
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
        {showImportModal && (
          <div className="import-modal-overlay" onClick={closeImportModal}>
            <div
              className="import-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="import-modal-header">
                <h3>Upload file</h3>

                <button type="button" onClick={closeImportModal}>
                  ×
                </button>
              </div>

              <div
                className={`import-dropzone ${
                  dragActive ? "active" : ""
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => importInputRef.current?.click()}
              >
                <div className="import-dropzone-icon">☁</div>

                {!selectedImportFile ? (
                  <p>
                    Drag &amp; Drop your file or <span>Browse</span>
                  </p>
                ) : (
                  <div className="import-selected-file">
                    <strong>{selectedImportFile.name}</strong>
                    <small>Ready to upload</small>
                  </div>
                )}
              </div>

              <div className="import-modal-footer">
                <p>Supported formats: .xlsx, .csv</p>
                <p className="import-warning">
                      Warning: Column names should match the project form fields to import correctly.
                </p>
                <button
                  type="button"
                  className="import-upload-btn"
                  onClick={submitImportFile}
                >
                  Upload
                </button>
              </div>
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