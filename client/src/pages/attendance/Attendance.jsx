import "./Attendance.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

const statuses = ["Present", "Late", "Absent", "Half Day", "Remote"];

const getStoredArray = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
};

function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const today = new Date().toISOString().slice(0, 10);

  const [formData, setFormData] = useState({
    employeeId: "",
    employeeName: "",
    date: today,
    checkIn: "",
    checkOut: "",
    status: "Present",
  });

  useEffect(() => {
    setEmployees(getStoredArray("employees"));
    setRecords(getStoredArray("attendance"));
    setDateFilter(today);
  }, []);

  const saveRecords = (updatedRecords) => {
    setRecords(updatedRecords);
    localStorage.setItem("attendance", JSON.stringify(updatedRecords));
  };

  const getEmployeeName = (employeeId, record) => {
    const employee = employees.find(
      (emp) => String(emp.id || emp._id) === String(employeeId)
    );

    return employee?.name || record?.employeeName || "Unknown Employee";
  };

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const employeeName = getEmployeeName(
        record.employeeId,
        record
      ).toLowerCase();

      const matchesSearch = employeeName.includes(search.toLowerCase());
      const matchesDate = !dateFilter || record.date === dateFilter;

      return matchesSearch && matchesDate;
    });
  }, [records, search, dateFilter, employees]);

  const summary = useMemo(() => {
    return {
      Present: filteredRecords.filter((record) => record.status === "Present")
        .length,
      Late: filteredRecords.filter((record) => record.status === "Late").length,
      Absent: filteredRecords.filter((record) => record.status === "Absent")
        .length,
      "Half Day": filteredRecords.filter(
        (record) => record.status === "Half Day"
      ).length,
      Remote: filteredRecords.filter((record) => record.status === "Remote")
        .length,
    };
  }, [filteredRecords]);

  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      employeeId: "",
      employeeName: "",
      date: today,
      checkIn: "",
      checkOut: "",
      status: "Present",
    });
    setShowModal(true);
  };

  const openEditModal = (record) => {
    setEditingId(record.id);
    setFormData({
      employeeId: record.employeeId || "",
      employeeName: record.employeeName || "",
      date: record.date || today,
      checkIn: record.checkIn || "",
      checkOut: record.checkOut || "",
      status: record.status || "Present",
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm("Delete this attendance record?");
    if (!confirmed) return;

    const updatedRecords = records.filter((record) => record.id !== id);
    saveRecords(updatedRecords);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "employeeId") {
      const selectedEmployee = employees.find(
        (employee) => String(employee.id || employee._id) === String(value)
      );

      setFormData((prev) => ({
        ...prev,
        employeeId: value,
        employeeName: selectedEmployee?.name || "",
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleStatusChangeInTable = (recordId, newStatus) => {
    const updatedRecords = records.map((record) =>
      record.id === recordId
        ? {
            ...record,
            status: newStatus,
          }
        : record
    );

    saveRecords(updatedRecords);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.employeeId || !formData.date || !formData.status) {
      alert("Please fill in all required fields.");
      return;
    }

    if (editingId) {
      const updatedRecords = records.map((record) =>
        record.id === editingId
          ? {
              ...record,
              employeeId: formData.employeeId,
              employeeName:
                formData.employeeName ||
                getEmployeeName(formData.employeeId, record),
              date: formData.date,
              checkIn: formData.checkIn,
              checkOut: formData.checkOut,
              status: formData.status,
            }
          : record
      );

      saveRecords(updatedRecords);
    } else {
      const newRecord = {
        id: Date.now(),
        employeeId: formData.employeeId,
        employeeName: formData.employeeName,
        date: formData.date,
        checkIn: formData.checkIn,
        checkOut: formData.checkOut,
        status: formData.status,
        source: "admin",
      };

      saveRecords([...records, newRecord]);
    }

    setShowModal(false);
  };

  return (
    <div className="attendance-page">
      <Sidebar />

      <main className="attendance-main">
        <div className="attendance-header">
          <div>
            <h1 className="attendance-title">Web Attendance</h1>
            <p className="attendance-subtitle">
              Manually record and manage attendance for all employees
            </p>
          </div>

          <button className="attendance-add-btn" onClick={openAddModal}>
            <HiOutlinePlus size={20} />
            <span>Add Attendance</span>
          </button>
        </div>

        <div className="attendance-toolbar">
          <div className="attendance-search">
            <HiOutlineMagnifyingGlass size={20} />
            <input
              type="text"
              placeholder="Search employee..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <input
            className="attendance-date-filter"
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />

          <button
            className="attendance-all-dates-btn"
            onClick={() => setDateFilter("")}
          >
            All Dates
          </button>
        </div>

        <div className="attendance-summary">
          <div className="attendance-summary-card present">
            <h3>{summary.Present}</h3>
            <p>Present</p>
          </div>

          <div className="attendance-summary-card late">
            <h3>{summary.Late}</h3>
            <p>Late</p>
          </div>

          <div className="attendance-summary-card absent">
            <h3>{summary.Absent}</h3>
            <p>Absent</p>
          </div>

          <div className="attendance-summary-card halfday">
            <h3>{summary["Half Day"]}</h3>
            <p>Half Day</p>
          </div>

          <div className="attendance-summary-card remote">
            <h3>{summary.Remote}</h3>
            <p>Remote</p>
          </div>
        </div>

        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>SL.</th>
                <th>EMPLOYEE</th>
                <th>DATE</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={record.id}>
                    <td>{index + 1}</td>
                    <td>{getEmployeeName(record.employeeId, record)}</td>
                    <td>{record.date}</td>
                    <td>{record.checkIn || "N/A"}</td>
                    <td>{record.checkOut || "N/A"}</td>
                    <td>
                      <select
                        className={`attendance-status-select ${record.status
                          .replace(" ", "-")
                          .toLowerCase()}`}
                        value={record.status}
                        onChange={(e) =>
                          handleStatusChangeInTable(record.id, e.target.value)
                        }
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="attendance-actions">
                        <button onClick={() => openEditModal(record)}>
                          <HiOutlinePencil size={18} />
                        </button>

                        <button onClick={() => handleDelete(record.id)}>
                          <HiOutlineTrash size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="attendance-empty">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {showModal && (
          <div className="attendance-modal-overlay">
            <div className="attendance-modal">
              <div className="attendance-modal-header">
                <h2>
                  {editingId ? "Edit Attendance" : "Add Attendance Record"}
                </h2>

                <button onClick={() => setShowModal(false)}>
                  <HiOutlineXMark size={22} />
                </button>
              </div>

              <form className="attendance-form" onSubmit={handleSubmit}>
                <div className="attendance-form-group">
                  <label>Employee *</label>
                  <select
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleChange}
                    disabled={!!editingId}
                  >
                    <option value="">Select employee</option>

                    {employees.map((employee) => (
                      <option
                        key={employee.id || employee._id}
                        value={employee.id || employee._id}
                      >
                        {employee.name}
                      </option>
                    ))}

                    {editingId &&
                      formData.employeeId &&
                      !employees.some(
                        (employee) =>
                          String(employee.id || employee._id) ===
                          String(formData.employeeId)
                      ) && (
                        <option value={formData.employeeId}>
                          {formData.employeeName || "Self Attendance User"}
                        </option>
                      )}
                  </select>
                </div>

                <div className="attendance-form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                  />
                </div>

                <div className="attendance-form-row">
                  <div className="attendance-form-group">
                    <label>Check In</label>
                    <input
                      type="time"
                      name="checkIn"
                      value={formData.checkIn}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="attendance-form-group">
                    <label>Check Out</label>
                    <input
                      type="time"
                      name="checkOut"
                      value={formData.checkOut}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="attendance-form-group">
                  <label>Status *</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>

                <button className="attendance-save-btn" type="submit">
                  {editingId ? "Save Changes" : "Save Attendance"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Attendance;