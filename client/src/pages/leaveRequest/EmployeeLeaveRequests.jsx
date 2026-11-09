import "./LeaveRequests.css";

import Sidebar
from "../../components/Sidebar";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useAuth }
from "../../context/AuthContext";
import { createNotification } from "../../api/notificationApi";
import {
  HiOutlinePlus,
  HiOutlineXMark,
  HiOutlineChevronDown,
  HiOutlineEye,
  HiOutlinePencil,
  HiOutlineTrash,
} from "react-icons/hi2";

const LEAVE_TYPES = [
  "Annual",
  "Sick",
  "Personal",
  "Casual",
  "Emergency",
];

const STATUS_OPTIONS = [
  "All Status",
  "Pending",
  "Approved",
  "Rejected",
];

function EmployeeLeaveRequests() {

  const { currentUser } =
    useAuth();
  console.log(currentUser);
  const [
    requests,
    setRequests,
  ] = useState([]);

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("All Status");

  const [
    showModal,
    setShowModal,
  ] = useState(false);

  const [
    editingRequest,
    setEditingRequest,
  ] = useState(null);

  const [
    viewRequest,
    setViewRequest,
  ] = useState(null);

  const [
    formData,
    setFormData,
  ] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });

  useEffect(() => {

    fetchLeaves();

  }, []);

  const fetchLeaves = async () => {

    try {

        const response =
        await fetch(
            `${import.meta.env.VITE_API_URL}/leaves/my-requests`,
            {
            headers: {
                Authorization:
                `Bearer ${localStorage.getItem("token")}`,
            },
            }
        );

      const data =
        await response.json();

      const myRequests =
        Array.isArray(data)
          ? data.filter(
              (item) =>
                item.user_id ===
                currentUser.id
            )
          : [];

      setRequests(myRequests);

    } catch (error) {

      console.log(error);
    }
  };

  const resetForm = () => {

    setFormData({
      leaveType: "",
      startDate: "",
      endDate: "",
      reason: "",
    });
  };

  const filteredRequests =
    useMemo(() => {

      if (
        statusFilter ===
        "All Status"
      ) {

        return requests;
      }

      return requests.filter(
        (request) =>
          request.status ===
          statusFilter
      );

    }, [requests, statusFilter]);

  const getDaysCount = (
    startDate,
    endDate
  ) => {

    if (
      !startDate ||
      !endDate
    ) return 0;

    const start =
      new Date(startDate);

    const end =
      new Date(endDate);

    const diff =
      Math.round(
        (end - start) /
        (1000 * 60 * 60 * 24)
      ) + 1;

    return diff > 0
      ? diff
      : 0;
  };

  const formatRange = (
    startDate,
    endDate
  ) => {

    const start =
      new Date(startDate);

    const end =
      new Date(endDate);

    const startText =
      start.toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
        }
      );

    const endText =
      end.toLocaleDateString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          year: "numeric",
        }
      );

    return `${startText} — ${endText}`;
  };

  const getStatusClass =
    (status) => {

      if (
        status === "Approved"
      ) {
        return "leave-status-approved";
      }

      if (
        status === "Rejected"
      ) {
        return "leave-status-rejected";
      }

      return "leave-status-pending";
    };

  const handleOpenNew = () => {

    resetForm();

    setEditingRequest(null);

    setShowModal(true);
  };

  const handleEdit = (
    request
  ) => {

    if (
      request.status !==
      "Pending"
    ) {

      return;
    }

    setEditingRequest(request);

    setFormData({
      leaveType:
        request.leave_type || "",

      startDate:
        request.start_date || "",

      endDate:
        request.end_date || "",

      reason:
        request.reason || "",
    });

    setShowModal(true);
  };

    const handleSubmit = async (e) => {

    e.preventDefault();

    const finalData = {

        user_id:
        currentUser.id,

        employee_id:
        currentUser.employee_id,

        employee_name:
        currentUser.name,

        leave_type:
        formData.leaveType,

        start_date:
        formData.startDate,

        end_date:
        formData.endDate,

        reason:
        formData.reason,

        status:
        editingRequest
            ? editingRequest.status
            : "Pending",
    };

    try {

        if (
        editingRequest
        ) {

        await fetch(
            `${import.meta.env.VITE_API_URL}/leaves/${editingRequest.id}`,
            {
            method: "PUT",

            headers: {
                "Content-Type":
                "application/json",

                Authorization:
                `Bearer ${localStorage.getItem("token")}`,
            },

            body:
                JSON.stringify(
                finalData
                ),
            }
        );

        } else {

        await fetch(
            `${import.meta.env.VITE_API_URL}/leaves`,
            {
            method: "POST",

            headers: {
                "Content-Type":
                "application/json",

                Authorization:
                `Bearer ${localStorage.getItem("token")}`,
            },

            body:
                JSON.stringify(
                finalData
                ),
            }
        );
        }

        await createNotification({
          title: editingRequest
            ? "Leave Request Updated"
            : "New Leave Request",
          message: `${currentUser?.name || "Employee"} ${
            editingRequest ? "updated" : "submitted"
          } a ${formData.leaveType} leave request`,
          type: "leave_request",
          recipient_role: "admin",
          actor_user_id: currentUser?.id || null,
        });

        fetchLeaves();

        setShowModal(false);

        resetForm();

    } catch (error) {

        console.log(error);
    }
    };

  const handleDelete =  async (id) => {

      const confirmed =
        window.confirm(
          "Delete request?"
        );

      if (!confirmed)
        return;
      const deletedRequest = requests.find(
        (request) =>
          String(request.id) === String(id)
      );
      try {

            await fetch(
            `${import.meta.env.VITE_API_URL}/leaves/${id}`,
            {
                method:
                "DELETE",

                headers: {
                Authorization:
                    `Bearer ${localStorage.getItem("token")}`,
                },
            }
            );
            await createNotification({
              title: "Leave Request Deleted",
              message: `${currentUser?.name || "Employee"} deleted a ${
                deletedRequest?.leave_type || ""
              } leave request`,
              type: "leave_request",
              recipient_role: "admin",
              actor_user_id: currentUser?.id || null,
            });
            fetchLeaves();

      } catch (error) {

        console.log(error);
      }
    };

  return (
    <div className="leave-page">

      <Sidebar />

      <main className="leave-main">

        <div className="leave-header">

          <div>

            <h1>
              Leave Requests
            </h1>

            <p>
              {
                requests.length
              } total requests
            </p>

          </div>

          <button
            className="leave-new-btn"
            onClick={
              handleOpenNew
            }
          >

            <HiOutlinePlus
              size={20}
            />

            <span>
              New Request
            </span>

          </button>

        </div>

        <div className="leave-toolbar">

          <div className="leave-select-wrap">

            <select
              value={
                statusFilter
              }
              onChange={(e) =>
                setStatusFilter(
                  e.target.value
                )
              }
            >

              {
                STATUS_OPTIONS.map(
                  (status) => (
                    <option
                      key={status}
                    >
                      {status}
                    </option>
                  )
                )
              }

            </select>

            <HiOutlineChevronDown
              size={18}
              className="leave-select-icon"
            />

          </div>

        </div>

        <div className="leave-list">

          {
            filteredRequests.map(
              (request) => {

                const days =
                  getDaysCount(
                    request.start_date,
                    request.end_date
                  );

                return (

                  <div
                    className="leave-card"
                    key={request.id}
                  >

                    <div className="leave-card-left">

                      <div className="leave-card-top">

                        <h3>
                          {
                            request.employee_name
                          }
                        </h3>

                        <span className="leave-type-badge">
                          {
                            request.leave_type
                          }
                        </span>

                        <span
                          className={`leave-status-badge ${getStatusClass(request.status)}`}
                        >
                          {
                            request.status
                          }
                        </span>

                      </div>

                      <p className="leave-date-line">

                        {
                          formatRange(
                            request.start_date,
                            request.end_date
                          )
                        }

                        <span>
                          (
                          {days}
                          {" "}days)
                        </span>

                      </p>
                      {request.reason && (

                        <p className="leave-reason">
                            {request.reason}
                        </p>

                      )}

                    </div>

                    <div className="leave-card-actions">

                      <button
                        className="leave-icon-btn"
                        onClick={() =>
                          setViewRequest(
                            request
                          )
                        }
                      >

                        <HiOutlineEye
                          size={20}
                        />

                      </button>

                      {
                        request.status ===
                        "Pending" && (
                          <>
                            <button
                              className="leave-icon-btn"
                              onClick={() =>
                                handleEdit(
                                  request
                                )
                              }
                            >

                              <HiOutlinePencil
                                size={20}
                              />

                            </button>

                            <button
                              className="leave-icon-btn"
                              onClick={() =>
                                handleDelete(
                                  request.id
                                )
                              }
                            >

                              <HiOutlineTrash
                                size={20}
                              />

                            </button>
                          </>
                        )
                      }

                    </div>

                  </div>
                );
              }
            )
          }

        </div>
        {showModal && (
        <div className="leave-modal-overlay">

            <div className="leave-modal">

            <div className="leave-modal-header">

                <h2>
                {
                    editingRequest
                    ? "Edit Leave Request"
                    : "New Leave Request"
                }
                </h2>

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

                <label>
                    Leave Type
                </label>

                <div className="leave-select-wrap">

                    <select
                    value={formData.leaveType}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        leaveType:
                            e.target.value,
                        }))
                    }
                    >

                    <option value="">
                        Select type
                    </option>

                    {
                        LEAVE_TYPES.map(
                        (type) => (
                            <option
                            key={type}
                            >
                            {type}
                            </option>
                        )
                        )
                    }

                    </select>

                    <HiOutlineChevronDown
                    size={18}
                    className="leave-select-icon"
                    />

                </div>

                </div>

                <div className="leave-form-grid">

                <div className="leave-form-group">

                    <label>
                    Start Date
                    </label>

                    <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        startDate:
                            e.target.value,
                        }))
                    }
                    />

                </div>

                <div className="leave-form-group">

                    <label>
                    End Date
                    </label>

                    <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                        setFormData((prev) => ({
                        ...prev,
                        endDate:
                            e.target.value,
                        }))
                    }
                    />

                </div>

                </div>

                <div className="leave-form-group">

                <label>
                    Reason
                </label>

                <textarea
                    value={formData.reason}
                    onChange={(e) =>
                    setFormData((prev) => ({
                        ...prev,
                        reason:
                        e.target.value,
                    }))
                    }
                />

                </div>

                <button
                type="submit"
                className="leave-submit-btn"
                >

                {
                    editingRequest
                    ? "Save Request"
                    : "Submit Request"
                }

                </button>

            </form>

            </div>

        </div>
        )}
        {viewRequest && (

        <div className="leave-modal-overlay">

            <div className="leave-view-modal">

            <div className="leave-modal-header">

                <h2>
                Leave Request Details
                </h2>

                <button
                type="button"
                onClick={() =>
                    setViewRequest(null)
                }
                >

                <HiOutlineXMark size={24} />

                </button>

            </div>

            <div className="leave-view-grid">

                <div className="leave-view-box">

                <h4>Employee</h4>

                <p>
                    {viewRequest.employee_name}
                </p>

                </div>

                <div className="leave-view-box">

                <h4>Leave Type</h4>

                <p>
                    {viewRequest.leave_type}
                </p>

                </div>

                <div className="leave-view-box">

                <h4>Status</h4>

                <p>
                    {viewRequest.status}
                </p>

                </div>

                <div className="leave-view-box">

                <h4>Reason</h4>

                <p>
                    {viewRequest.reason || "N/A"}
                </p>

                </div>

            </div>

            </div>

        </div>
        )}
      </main>

    </div>
  );
}

export default EmployeeLeaveRequests;