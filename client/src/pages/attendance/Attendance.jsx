import "./Attendance.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  getAttendance,
  createAttendance,
  updateAttendance,
  deleteAttendance,
} from "../../api/attendanceApi";

import { getEmployees } from "../../api/employeeApi";
import { getOfficeSetup } from "../../api/officeSetupApi";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

const statuses = ["Present", "Late", "Absent", "Half Day", "Remote"];



function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [officeSetup, setOfficeSetup] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");
  const [previewImage, setPreviewImage] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const [formData, setFormData] = useState({
    employeeId: "",
    employeeName: "",
    date: today,
    checkIn: "",
    checkOut: "",
    status: "Present",
  });

  const fetchAttendance = async () => {

    try {
      const setupData = await getOfficeSetup();
       setOfficeSetup(setupData);
      const employeeData =
        await getEmployees();

      setEmployees(employeeData);

      const attendanceData =
        await getAttendance();

      setRecords(attendanceData);

      setDateFilter(today);

    } catch (error) {

      console.log(error);
    }
  };

  useEffect(() => {

    fetchAttendance();

  }, []);


  const getEmployeeName = (employeeId, record) => {
    const employee = employees.find(
      (emp) => String(emp.id || emp._id) === String(employeeId)
    );

    return employee?.name || record?.employeeName || "Unknown Employee";
  };

  const normalizeAttendance = (record) => {

    return {

      id: record.id,

      employeeId:
        record.employee_id,

      employeeName:
        record.employee_name,

      date:
        record.attendance_date,

      checkIn:
        record.check_in,

      checkOut:
        record.check_out,

      status:
        record.status,

      source:
        record.source,
      checkInAddress:
        record.check_in_address || "",

      checkOutAddress:
        record.check_out_address || "",

      checkInPhoto:
        record.check_in_photo || "",

      checkOutPhoto:
        record.check_out_photo || "",
    };
  };

  const filteredRecords = useMemo(() => {
    return records
      .map(normalizeAttendance)
      .filter((record) => {
        const employeeName = getEmployeeName(
          record.employeeId,
          record
        ).toLowerCase();

        const matchesSearch = employeeName.includes(search.toLowerCase());

        const matchesDate =
          !dateFilter || record.date === dateFilter;

        const matchesStatus =
          statusFilter === "All" ||
          record.status === statusFilter;

        return matchesSearch && matchesDate && matchesStatus;
      });
  }, [records, search, dateFilter, statusFilter, employees]);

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

  const handleDelete = async (id) => {

    const confirmed = window.confirm(
      "Delete this attendance record?"
    );

    if (!confirmed) return;

    try {

      await deleteAttendance(id);

      fetchAttendance();

    } catch (error) {

      console.log(error);

      alert("Failed to delete attendance");
    }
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

  const handleStatusChangeInTable = async (
    recordId,
    newStatus
  ) => {

    try {

      await updateAttendance(
        recordId,
        {
          status: newStatus,
        }
      );

      fetchAttendance();

    } catch (error) {

      console.log(error);

      alert("Failed to update status");
    }
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !formData.employeeId ||
      !formData.date ||
      !formData.status
    ) {

      alert(
        "Please fill in all required fields."
      );

      return;
    }
    const alreadyExists = filteredRecords.some(
      (record) =>
        String(record.employeeId) === String(formData.employeeId) &&
        record.date === formData.date &&
        record.id !== editingId
    );

    if (alreadyExists) {

      alert(
        "Attendance already exists for this employee on this date."
      );

      return;
    }
    const isManualRemote =
      formData.status === "Remote";

    const officeAddress =
      officeSetup?.office_location || "";

    const payload = {
      employee_id: formData.employeeId,
      employee_name: formData.employeeName,
      attendance_date: formData.date,
      check_in: formData.checkIn,
      check_out: formData.checkOut,
      status: formData.status,
      source: "admin",

      check_in_address:
        !isManualRemote && formData.checkIn
          ? officeAddress
          : "",

      check_out_address:
        !isManualRemote && formData.checkOut
          ? officeAddress
          : "",

      check_in_photo: "",
      check_out_photo: "",
    };

    try {

      if (editingId) {

        await updateAttendance(
          editingId,
          payload
        );

      } else {

        await createAttendance(
          payload
        );
      }

      fetchAttendance();

      setShowModal(false);

    } catch (error) {

      console.log(error);

      alert(
        "Failed to save attendance"
      );
    }
  };

  return (
    <div className="attendance-page">
      <Sidebar />
      {showPreview && (
        <div
          className="attendance-image-preview-overlay"
          onClick={() => setShowPreview(false)}
        >
          <div
            className="attendance-image-preview-box"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={previewImage} alt="Preview" />

            <button onClick={() => setShowPreview(false)}>
              ×
            </button>
          </div>
        </div>
      )}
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
          <div
            className={`attendance-summary-card present ${
              statusFilter === "Present" ? "active" : ""
            }`}
            onClick={() =>
                setStatusFilter(
                  statusFilter === "Present"
                    ? "All"
                    : "Present"
                )
              }
            >
            <h3>{summary.Present}</h3>
            <p>Present</p>
          </div>

          <div
            className={`attendance-summary-card late ${
              statusFilter === "Late" ? "active" : ""
            }`}
            onClick={() =>
              setStatusFilter(
                statusFilter === "Late"
                  ? "All"
                  : "Late"
              )
            }
          >
            <h3>{summary.Late}</h3>
            <p>Late</p>
          </div>

          <div
            className={`attendance-summary-card absent ${
              statusFilter === "Absent" ? "active" : ""
            }`}
            onClick={() =>
              setStatusFilter(
                statusFilter === "Absent"
                  ? "All"
                  : "Absent"
              )
            }
          >
            <h3>{summary.Absent}</h3>
            <p>Absent</p>
          </div>

          <div
            className={`attendance-summary-card halfday ${
              statusFilter === "Half Day" ? "active" : ""
            }`}
            onClick={() =>
              setStatusFilter(
                statusFilter === "Half Day"
                  ? "All"
                  : "Half Day"
              )
            }
          >
            <h3>{summary["Half Day"]}</h3>
            <p>Half Day</p>
          </div>

          <div
            className={`attendance-summary-card remote ${
              statusFilter === "Remote" ? "active" : ""
            }`}
            onClick={() =>
              setStatusFilter(
                statusFilter === "Remote"
                  ? "All"
                  : "Remote"
              )
            }
          >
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
                <th>ADDRESS</th>
                <th>PHOTOS</th>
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
                    <td className="attendance-date-text">
                      {record.date}
                    </td>

                    <td className="attendance-time-text">
                      {record.checkIn || "N/A"}
                    </td>

                    <td className="attendance-time-text">
                      {record.checkOut || "N/A"}
                    </td>

                    <td>
                      {record.checkInAddress || record.checkOutAddress ? (
                        <div className="attendance-address-cell">
                          {record.checkInAddress && (
                            <p>
                              <strong>In:</strong> {record.checkInAddress}
                            </p>
                          )}

                          {record.checkOutAddress && (
                            <p>
                              <strong>Out:</strong> {record.checkOutAddress}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="attendance-manual-empty">—</span>
                      )}
                    </td>

                    <td>
                      {record.source === "self" ? (
                        <div className="attendance-photo-cell">
                          {record.checkInPhoto && (
                            <img
                              src={record.checkInPhoto}
                              alt="Check In"
                              onClick={() => {
                                setPreviewImage(record.checkInPhoto);
                                setShowPreview(true);
                              }}
                            />
                          )}

                          {record.checkOutPhoto && (
                            <img
                              src={record.checkOutPhoto}
                              alt="Check Out"
                              onClick={() => {
                                setPreviewImage(record.checkOutPhoto);
                                setShowPreview(true);
                              }}
                            />
                          )}
                        </div>
                      ) : (
                        <span className="attendance-manual-badge">
                          Manual Record
                        </span>
                      )}
                    </td>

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
                  <td colSpan="9" className="attendance-empty">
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