import "./LeaveRequests.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlineXMark,
  HiOutlineChevronDown,
  HiOutlineCheck,
  HiOutlineXMark as HiClose,
  HiOutlineEye,
  HiOutlinePencil,
  HiOutlineTrash,
} from "react-icons/hi2";

const LEAVE_TYPES = ["Annual", "Sick", "Personal", "Casual", "Emergency"];
const STATUS_OPTIONS = ["All Status", "Pending", "Approved", "Rejected"];

function LeaveRequests() {
  const [employees, setEmployees] = useState([]);
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All Status");

  const [showModal, setShowModal] = useState(false);
  const [editingRequest, setEditingRequest] = useState(null);
  const [viewRequest, setViewRequest] = useState(null);

  const [formData, setFormData] = useState({
    employeeId: "",
    employeeName: "",
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
    status: "Pending",
  });

  useEffect(() => {
    const savedEmployees = JSON.parse(localStorage.getItem("employees")) || [];
    const savedRequests = JSON.parse(localStorage.getItem("leaveRequests")) || [];

    setEmployees(Array.isArray(savedEmployees) ? savedEmployees : []);
    setRequests(Array.isArray(savedRequests) ? savedRequests : []);
  }, []);

  const saveRequests = (updatedRequests) => {
    setRequests(updatedRequests);
    localStorage.setItem("leaveRequests", JSON.stringify(updatedRequests));
  };

  const resetForm = () => {
    setFormData({
      employeeId: "",
      employeeName: "",
      leaveType: "",
      startDate: "",
      endDate: "",
      reason: "",
      status: "Pending",
    });
  };

  const getEmployeeNameById = (id) => {
    const employee = employees.find(
      (emp) => String(emp.id || emp._id) === String(id)
    );
    return employee?.name || "";
  };

  const getDaysCount = (startDate, endDate) => {
    if (!startDate || !endDate) return 0;

    const start = new Date(startDate);
    const end = new Date(endDate);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    const diff = Math.round((end - start) / (1000 * 60 * 60 * 24)) + 1;
    return diff > 0 ? diff : 0;
  };

  const filteredRequests = useMemo(() => {
    if (statusFilter === "All Status") return requests;
    return requests.filter((request) => request.status === statusFilter);
  }, [requests, statusFilter]);

  const handleOpenNew = () => {
    resetForm();
    setEditingRequest(null);
    setShowModal(true);
  };

  const handleEdit = (request) => {
    setEditingRequest(request);
    setFormData({
      employeeId: request.employeeId || "",
      employeeName: request.employeeName || "",
      leaveType: request.leaveType || "",
      startDate: request.startDate || "",
      endDate: request.endDate || "",
      reason: request.reason || "",
      status: request.status || "Pending",
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !formData.employeeId ||
      !formData.leaveType ||
      !formData.startDate ||
      !formData.endDate
    ) {
      alert("Please fill all required fields.");
      return;
    }

    if (new Date(formData.endDate) < new Date(formData.startDate)) {
      alert("End date cannot be before start date.");
      return;
    }

    const finalData = {
      id: editingRequest ? editingRequest.id : Date.now(),
      employeeId: formData.employeeId,
      employeeName: getEmployeeNameById(formData.employeeId),
      leaveType: formData.leaveType,
      startDate: formData.startDate,
      endDate: formData.endDate,
      reason: formData.reason,
      status: editingRequest ? formData.status : "Pending",
      createdAt: editingRequest ? editingRequest.createdAt : new Date().toISOString(),
    };

    const updatedRequests = editingRequest
      ? requests.map((request) =>
          request.id === editingRequest.id ? finalData : request
        )
      : [finalData, ...requests];

    saveRequests(updatedRequests);
    setShowModal(false);
    setEditingRequest(null);
    resetForm();
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm("Delete this leave request?");
    if (!confirmed) return;

    const updatedRequests = requests.filter((request) => request.id !== id);
    saveRequests(updatedRequests);
  };

  const handleStatusChange = (id, newStatus) => {
    const updatedRequests = requests.map((request) =>
      request.id === id ? { ...request, status: newStatus } : request
    );
    saveRequests(updatedRequests);

    if (viewRequest && viewRequest.id === id) {
      setViewRequest((prev) => ({ ...prev, status: newStatus }));
    }
  };

  const formatRange = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    const startText = start.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });

    const endText =
      start.getFullYear() === end.getFullYear()
        ? end.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })
        : end.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          });

    return `${startText} — ${endText}`;
  };

  const getStatusClass = (status) => {
    if (status === "Approved") return "leave-status-approved";
    if (status === "Rejected") return "leave-status-rejected";
    return "leave-status-pending";
  };

  return (
    <div className="leave-page">
      <Sidebar />

      <main className="leave-main">
        <div className="leave-header">
          <div>
            <h1>Leave Requests</h1>
            <p>{requests.length} total requests</p>
          </div>

          <button className="leave-new-btn" onClick={handleOpenNew}>
            <HiOutlinePlus size={20} />
            <span>New Request</span>
          </button>
        </div>

        <div className="leave-toolbar">
          <div className="leave-select-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </select>
            <HiOutlineChevronDown size={18} className="leave-select-icon" />
          </div>
        </div>

        <div className="leave-list">
          {filteredRequests.map((request) => {
            const days = getDaysCount(request.startDate, request.endDate);

            return (
              <div className="leave-card" key={request.id}>
                <div className="leave-card-left">
                  <div className="leave-card-top">
                    <h3>{request.employeeName}</h3>

                    <span className="leave-type-badge">{request.leaveType}</span>

                    <span className={`leave-status-badge ${getStatusClass(request.status)}`}>
                      {request.status === "Approved" && <HiOutlineCheck size={14} />}
                      {request.status === "Rejected" && <HiClose size={14} />}
                      {request.status === "Pending" && <span className="leave-status-dot">◔</span>}
                      {request.status}
                    </span>
                  </div>

                  <p className="leave-date-line">
                    {formatRange(request.startDate, request.endDate)}{" "}
                    <span>({days} day{days !== 1 ? "s" : ""})</span>
                  </p>

                  {request.reason && <p className="leave-reason">{request.reason}</p>}
                </div>

                <div className="leave-card-actions">
                  {request.status === "Pending" && (
                    <>
                      <button
                        className="leave-approve-btn"
                        onClick={() => handleStatusChange(request.id, "Approved")}
                      >
                        <HiOutlineCheck size={18} />
                        <span>Approve</span>
                      </button>

                      <button
                        className="leave-reject-btn"
                        onClick={() => handleStatusChange(request.id, "Rejected")}
                      >
                        <HiClose size={18} />
                        <span>Reject</span>
                      </button>
                    </>
                  )}

                  <button
                    className="leave-icon-btn"
                    onClick={() => setViewRequest(request)}
                    title="View"
                  >
                    <HiOutlineEye size={20} />
                  </button>

                  <button
                    className="leave-icon-btn"
                    onClick={() => handleEdit(request)}
                    title="Edit"
                  >
                    <HiOutlinePencil size={20} />
                  </button>

                  <button
                    className="leave-icon-btn"
                    onClick={() => handleDelete(request.id)}
                    title="Delete"
                  >
                    <HiOutlineTrash size={20} />
                  </button>
                </div>
              </div>
            );
          })}

          {filteredRequests.length === 0 && (
            <div className="leave-empty">
              <h3>No leave requests found</h3>
            </div>
          )}
        </div>

        {showModal && (
          <div className="leave-modal-overlay">
            <div className="leave-modal">
              <div className="leave-modal-header">
                <h2>{editingRequest ? "Edit Leave Request" : "New Leave Request"}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingRequest(null);
                    resetForm();
                  }}
                >
                  <HiOutlineXMark size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="leave-form-group">
                  <label>Employee</label>
                  <div className="leave-select-wrap">
                    <select
                      value={formData.employeeId}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          employeeId: e.target.value,
                          employeeName: getEmployeeNameById(e.target.value),
                        }))
                      }
                    >
                      <option value="">Select employee</option>
                      {employees.map((employee) => (
                        <option key={employee.id || employee._id} value={employee.id || employee._id}>
                          {employee.name}
                        </option>
                      ))}
                    </select>
                    <HiOutlineChevronDown size={18} className="leave-select-icon" />
                  </div>
                </div>

                <div className="leave-form-group">
                  <label>Leave Type</label>
                  <div className="leave-select-wrap">
                    <select
                      value={formData.leaveType}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, leaveType: e.target.value }))
                      }
                    >
                      <option value="">Select type</option>
                      {LEAVE_TYPES.map((type) => (
                        <option key={type}>{type}</option>
                      ))}
                    </select>
                    <HiOutlineChevronDown size={18} className="leave-select-icon" />
                  </div>
                </div>

                <div className="leave-form-grid">
                  <div className="leave-form-group">
                    <label>Start Date</label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, startDate: e.target.value }))
                      }
                    />
                  </div>

                  <div className="leave-form-group">
                    <label>End Date</label>
                    <input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, endDate: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="leave-form-group">
                  <label>Reason</label>
                  <textarea
                    value={formData.reason}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, reason: e.target.value }))
                    }
                  />
                </div>

                <button type="submit" className="leave-submit-btn">
                  {editingRequest ? "Save Request" : "Submit Request"}
                </button>
              </form>
            </div>
          </div>
        )}

        {viewRequest && (
          <div className="leave-modal-overlay">
            <div className="leave-view-modal">
              <div className="leave-modal-header">
                <h2>Leave Request Details</h2>
                <button type="button" onClick={() => setViewRequest(null)}>
                  <HiOutlineXMark size={24} />
                </button>
              </div>

              <div className="leave-view-grid">
                <div className="leave-view-box">
                  <h4>Employee</h4>
                  <p>{viewRequest.employeeName}</p>
                </div>

                <div className="leave-view-box">
                  <h4>Leave Type</h4>
                  <p>{viewRequest.leaveType}</p>
                </div>

                <div className="leave-view-box">
                  <h4>Status</h4>
                  <p>{viewRequest.status}</p>
                </div>

                <div className="leave-view-box">
                  <h4>Duration</h4>
                  <p>
                    {formatRange(viewRequest.startDate, viewRequest.endDate)} (
                    {getDaysCount(viewRequest.startDate, viewRequest.endDate)} day
                    {getDaysCount(viewRequest.startDate, viewRequest.endDate) !== 1 ? "s" : ""})
                  </p>
                </div>

                <div className="leave-view-box full">
                  <h4>Reason</h4>
                  <p>{viewRequest.reason || "N/A"}</p>
                </div>
              </div>

              <div className="leave-view-actions">
                {viewRequest.status === "Pending" && (
                  <>
                    <button
                      className="leave-approve-btn"
                      onClick={() => handleStatusChange(viewRequest.id, "Approved")}
                    >
                      <HiOutlineCheck size={18} />
                      <span>Approve</span>
                    </button>

                    <button
                      className="leave-reject-btn"
                      onClick={() => handleStatusChange(viewRequest.id, "Rejected")}
                    >
                      <HiClose size={18} />
                      <span>Reject</span>
                    </button>
                  </>
                )}

                <button
                  className="leave-outline-btn"
                  onClick={() => {
                    setViewRequest(null);
                    handleEdit(viewRequest);
                  }}
                >
                  <HiOutlinePencil size={18} />
                  <span>Edit</span>
                </button>

                <button
                  className="leave-outline-btn danger"
                  onClick={() => {
                    const id = viewRequest.id;
                    setViewRequest(null);
                    handleDelete(id);
                  }}
                >
                  <HiOutlineTrash size={18} />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default LeaveRequests;