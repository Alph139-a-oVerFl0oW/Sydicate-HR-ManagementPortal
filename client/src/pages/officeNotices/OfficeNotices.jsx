import "./OfficeNotices.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlinePlus,
  HiOutlineXMark,
  HiOutlineChevronDown,
  HiOutlineTrash,
  HiOutlineEye,
  HiOutlinePencil,
} from "react-icons/hi2";
import { BsPinAngle, BsPinAngleFill } from "react-icons/bs";

const CATEGORY_OPTIONS = [
  "Urgent",
  "Finance",
  "Holiday",
  "Safety",
  "Bonus",
  "Working Hours",
  "Meeting",
];

const DEFAULT_AUDIENCE_OPTIONS = [
  "All Employees",
  "HR",
  "Executives",
  "Engineers",
];

function OfficeNotices() {
  const [notices, setNotices] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [viewNotice, setViewNotice] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "Urgent",
    audience: "All Employees",
    publishedBy: "",
  });

  useEffect(() => {
    const savedNotices = JSON.parse(localStorage.getItem("officeNotices")) || [];
    const savedEmployees = JSON.parse(localStorage.getItem("employees")) || [];

    setNotices(Array.isArray(savedNotices) ? savedNotices : []);
    setEmployees(Array.isArray(savedEmployees) ? savedEmployees : []);
  }, []);

  const saveNotices = (updatedNotices) => {
    setNotices(updatedNotices);
    localStorage.setItem("officeNotices", JSON.stringify(updatedNotices));
  };

  const audienceOptions = useMemo(() => {
    const departmentNames = employees
      .map((employee) => employee.department)
      .filter(Boolean);

    return [...new Set([...DEFAULT_AUDIENCE_OPTIONS, ...departmentNames])];
  }, [employees]);

  const filteredNotices = useMemo(() => {
    let result = [...notices];

    if (categoryFilter !== "All Categories") {
      result = result.filter((notice) => notice.category === categoryFilter);
    }

    result.sort((a, b) => {
      if (a.isPinned !== b.isPinned) {
        return b.isPinned - a.isPinned;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [notices, categoryFilter]);

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      category: "Urgent",
      audience: "All Employees",
      publishedBy: "",
    });
  };

  const openCreateModal = () => {
    resetForm();
    setEditingNotice(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingNotice(null);
    resetForm();
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      alert("Please fill Title and Content.");
      return;
    }

    const noticeData = {
      id: editingNotice ? editingNotice.id : Date.now(),
      title: formData.title.trim(),
      content: formData.content.trim(),
      category: formData.category,
      audience: formData.audience,
      publishedBy: formData.publishedBy.trim() || "N/A",
      createdAt: editingNotice?.createdAt || new Date().toISOString(),
      isPinned: editingNotice?.isPinned || false,
    };

    const updatedNotices = editingNotice
      ? notices.map((notice) =>
          notice.id === editingNotice.id ? noticeData : notice
        )
      : [noticeData, ...notices];

    saveNotices(updatedNotices);
    closeModal();
  };

  const handleEdit = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title || "",
      content: notice.content || "",
      category: notice.category || "Urgent",
      audience: notice.audience || "All Employees",
      publishedBy: notice.publishedBy || "",
    });
    setShowModal(true);
  };

  const handleDelete = (id) => {
    const confirmed = window.confirm("Delete this notice?");
    if (!confirmed) return;

    const updatedNotices = notices.filter((notice) => notice.id !== id);
    saveNotices(updatedNotices);

    if (viewNotice?.id === id) {
      setViewNotice(null);
    }
  };

  const togglePin = (id) => {
    const updatedNotices = notices.map((notice) =>
      notice.id === id
        ? {
            ...notice,
            isPinned: !notice.isPinned,
          }
        : notice
    );

    saveNotices(updatedNotices);

    if (viewNotice?.id === id) {
      const updatedView = updatedNotices.find((item) => item.id === id);
      setViewNotice(updatedView || null);
    }
  };

  const formatDate = (dateValue) => {
    if (!dateValue) return "N/A";

    return new Date(dateValue).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="notice-page">
      <Sidebar />

      <main className="notice-main">
        <div className="notice-header">
          <div>
            <h1>Office Notices</h1>
            <p>Company-wide announcements and notices</p>
          </div>

          <button className="notice-new-btn" onClick={openCreateModal}>
            <HiOutlinePlus size={18} />
            <span>Post Notice</span>
          </button>
        </div>

        <div className="notice-toolbar">
          <div className="notice-select-wrap">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option>All Categories</option>
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            <HiOutlineChevronDown size={18} className="notice-select-icon" />
          </div>
        </div>

        <div className="notice-list">
          {filteredNotices.length > 0 ? (
            filteredNotices.map((notice) => (
              <div
                key={notice.id}
                className={`notice-card ${notice.isPinned ? "notice-card-pinned" : ""}`}
              >
                <div className="notice-card-body">
                  <div className="notice-card-content">
                    <div className="notice-title-row">
                      <div className="notice-title-wrap">
                        {notice.isPinned && (
                          <span className="notice-title-pin">
                            <BsPinAngleFill size={16} />
                          </span>
                        )}

                        <h3>{notice.title}</h3>

                        <span className="notice-badge">{notice.category}</span>
                      </div>

                      <div className="notice-actions">
                        <button
                          type="button"
                          className={`notice-icon-btn ${
                            notice.isPinned ? "pinned" : ""
                          }`}
                          onClick={() => togglePin(notice.id)}
                          title={notice.isPinned ? "Unpin" : "Pin"}
                        >
                          {notice.isPinned ? (
                            <BsPinAngleFill size={18} />
                          ) : (
                            <BsPinAngle size={18} />
                          )}
                        </button>

                        <button
                          type="button"
                          className="notice-icon-btn"
                          onClick={() => setViewNotice(notice)}
                          title="View"
                        >
                          <HiOutlineEye size={19} />
                        </button>

                        <button
                          type="button"
                          className="notice-icon-btn"
                          onClick={() => handleEdit(notice)}
                          title="Edit"
                        >
                          <HiOutlinePencil size={19} />
                        </button>

                        <button
                          type="button"
                          className="notice-icon-btn delete"
                          onClick={() => handleDelete(notice.id)}
                          title="Delete"
                        >
                          <HiOutlineTrash size={19} />
                        </button>
                      </div>
                    </div>

                    <div className="notice-content">
                      {notice.content.split("\n").map((line, index) => (
                        <p key={index}>{line}</p>
                      ))}
                    </div>

                    <div className="notice-meta">
                      <span>
                        <strong>For:</strong> {notice.audience}
                      </span>
                      <span>
                        <strong>By</strong> {notice.publishedBy}
                      </span>
                      <span>{formatDate(notice.createdAt)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="notice-empty">
              <h3>No notices found</h3>
              <p>Create your first office notice.</p>
            </div>
          )}
        </div>

        {showModal && (
          <div className="notice-modal-overlay">
            <div className="notice-modal">
              <div className="notice-modal-header">
                <h2>{editingNotice ? "Edit Office Notice" : "Post Office Notice"}</h2>
                <button type="button" onClick={closeModal}>
                  <HiOutlineXMark size={25} />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="notice-form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                </div>

                <div className="notice-form-group">
                  <label>Content *</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                  />
                </div>

                <div className="notice-form-grid">
                  <div className="notice-form-group">
                    <label>Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) =>
                        setFormData({ ...formData, category: e.target.value })
                      }
                    >
                      {CATEGORY_OPTIONS.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </select>
                  </div>

                  <div className="notice-form-group">
                    <label>Send To</label>
                    <select
                      value={formData.audience}
                      onChange={(e) =>
                        setFormData({ ...formData, audience: e.target.value })
                      }
                    >
                      {audienceOptions.map((option) => (
                        <option key={option}>{option}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="notice-form-group">
                  <label>Published By</label>
                  <input
                    type="text"
                    value={formData.publishedBy}
                    onChange={(e) =>
                      setFormData({ ...formData, publishedBy: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="notice-submit-btn">
                  {editingNotice ? "Save Notice" : "Publish Notice"}
                </button>
              </form>
            </div>
          </div>
        )}

        {viewNotice && (
          <div className="notice-modal-overlay">
            <div className="notice-view-modal">
              <div className="notice-modal-header">
                <h2>Office Notice Details</h2>
                <button type="button" onClick={() => setViewNotice(null)}>
                  <HiOutlineXMark size={25} />
                </button>
              </div>

              <div className="notice-view-box">
                <div className="notice-view-top">
                  {viewNotice.isPinned && (
                    <span className="notice-title-pin">
                      <BsPinAngleFill size={16} />
                    </span>
                  )}
                  <h3>{viewNotice.title}</h3>
                  <span className="notice-badge">{viewNotice.category}</span>
                </div>

                <div className="notice-view-content">
                  {viewNotice.content.split("\n").map((line, index) => (
                    <p key={index}>{line}</p>
                  ))}
                </div>

                <div className="notice-view-grid">
                  <div>
                    <h4>Send To</h4>
                    <p>{viewNotice.audience || "N/A"}</p>
                  </div>

                  <div>
                    <h4>Published By</h4>
                    <p>{viewNotice.publishedBy || "N/A"}</p>
                  </div>

                  <div>
                    <h4>Date</h4>
                    <p>{formatDate(viewNotice.createdAt)}</p>
                  </div>

                  <div>
                    <h4>Pinned</h4>
                    <p>{viewNotice.isPinned ? "Yes" : "No"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default OfficeNotices;