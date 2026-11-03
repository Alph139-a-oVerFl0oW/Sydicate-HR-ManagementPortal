import "./Attendance.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { getAttendance } from "../../api/attendanceApi";

const statuses = ["Present", "Late", "Absent", "Half Day", "Remote"];

function EmployeeAttendanceHistory() {
  const { currentUser } = useAuth();

  const [records, setRecords] = useState([]);
  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [previewImage, setPreviewImage] = useState("");
  const [showPreview, setShowPreview] = useState(false);

  const currentUserId = currentUser?.id;

  const fetchAttendance = async () => {
    try {
      const data = await getAttendance();
      setRecords(data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const normalizeAttendance = (record) => ({
    id: record.id,
    employeeId: record.employee_id,
    employeeName: record.employee_name,
    date: record.attendance_date,
    checkIn: record.check_in,
    checkOut: record.check_out,
    status: record.status,
    source: record.source,
    checkInAddress: record.check_in_address || "",
    checkOutAddress: record.check_out_address || "",
    checkInPhoto: record.check_in_photo || "",
    checkOutPhoto: record.check_out_photo || "",
  });

  const filteredRecords = useMemo(() => {
    return records
      .map(normalizeAttendance)
      .filter((record) => {
        const matchesEmployee =
          String(record.employeeId) === String(currentUserId);

        const matchesDate =
          !dateFilter || record.date === dateFilter;

        const matchesStatus =
          statusFilter === "All" ||
          record.status === statusFilter;

        return matchesEmployee && matchesDate && matchesStatus;
      });
  }, [records, currentUserId, dateFilter, statusFilter]);

  const summary = useMemo(() => {
    return {
      Present: filteredRecords.filter((r) => r.status === "Present").length,
      Late: filteredRecords.filter((r) => r.status === "Late").length,
      Absent: filteredRecords.filter((r) => r.status === "Absent").length,
      "Half Day": filteredRecords.filter((r) => r.status === "Half Day").length,
      Remote: filteredRecords.filter((r) => r.status === "Remote").length,
    };
  }, [filteredRecords]);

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
            <h1 className="attendance-title">Attendance History</h1>
            <p className="attendance-subtitle">
              View your monthly attendance history
            </p>
          </div>
        </div>

        <div className="attendance-toolbar">
          <div className="attendance-search">
            <input
              type="text"
              value={currentUser?.name || ""}
              disabled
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
            onClick={() => {
              setDateFilter("");
              setStatusFilter("All");
            }}
          >
            All Dates
          </button>
        </div>

        <div className="attendance-summary">
          {statuses.map((status) => (
            <div
              key={status}
              className={`attendance-summary-card ${
                status === "Half Day"
                  ? "halfday"
                  : status.toLowerCase()
              } ${statusFilter === status ? "active" : ""}`}
              onClick={() =>
                setStatusFilter(
                  statusFilter === status ? "All" : status
                )
              }
            >
              <h3>{summary[status]}</h3>
              <p>{status}</p>
            </div>
          ))}
        </div>

        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>SL.</th>
                <th>DATE</th>
                <th>CHECK IN</th>
                <th>CHECK OUT</th>
                <th>ADDRESS</th>
                <th>PHOTOS</th>
                <th>STATUS</th>
              </tr>
            </thead>

            <tbody>
              {filteredRecords.length > 0 ? (
                filteredRecords.map((record, index) => (
                  <tr key={record.id}>
                    <td>{index + 1}</td>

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
                    </td>

                    <td>
                      <span
                        className={`attendance-status ${record.status
                          .replace(" ", "-")
                          .toLowerCase()}`}
                      >
                        {record.status}
                      </span>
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
      </main>
    </div>
  );
}

export default EmployeeAttendanceHistory;