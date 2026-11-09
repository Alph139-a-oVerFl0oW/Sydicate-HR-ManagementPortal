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
import { useAuth }
from "../../context/AuthContext";
import {

  getOfficeNotices,

  createOfficeNotice,

  updateOfficeNotice,

  deleteOfficeNotice,

} from "../../api/officeNoticeApi";
import { createNotification } from "../../api/notificationApi";

const CATEGORY_OPTIONS = [
  "Urgent",
  "Finance",
  "Holiday",
  "Safety",
  "Bonus",
  "Working Hours",
  "Meeting",
  "Contract Termination",
];



function AdminOfficeNotices() {
  const { currentUser } =
  useAuth();
  const [notices, setNotices] = useState([]);
  const [users, setUsers] = useState([]);

  const [showModal, setShowModal] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [viewNotice, setViewNotice] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState("All Categories");

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    category: "Urgent",

    recipientId: "all",

    publishedBy: "",
  });

  useEffect(() => {
    fetchUsers();
    fetchNotices();
  }, []);
  const fetchUsers = async () => {

    try {

      const response =
        await fetch(
          `${import.meta.env.VITE_API_URL}/users`,
          {
            headers: {
              Authorization:
                `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

      const data =
        await response.json();

      console.log(data);

      setUsers(
        Array.isArray(data)
          ? data.filter(
              (user) =>
                user.role !== "admin"
            )
          : []
      );

    } catch (error) {

      console.log(error);
    }
  };

  const fetchNotices = async () => {

    try {

      const data =
        await getOfficeNotices();

      setNotices(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {

      console.log(error);
    }
  };


  const audienceOptions = [

    {
      id: "all",
      name: "All Employees",
    },

    ...users.map(
      (user) => ({
        id: user.id,
        name: user.name,
      })
    ),
  ];

  const filteredNotices = useMemo(() => {
    let result = [...notices];

    if (categoryFilter !== "All Categories") {
      result = result.filter((notice) => notice.category === categoryFilter);
    }

    result.sort((a, b) => {
      if (a.is_pinned !== b.is_pinned) {
        return b.is_pinned - a.is_pinned;
      }

      return new Date(b.created_at) - new Date(a.created_at);
    });

    return result;
  }, [notices, categoryFilter]);

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      category: "Urgent",
      recipientId: "all",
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

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (
      !formData.title.trim() ||
      !formData.content.trim()
    ) {

      alert(
        "Please fill Title and Content."
      );

      return;
    }

    const finalData = {

      title:
        formData.title.trim(),

      content:
        formData.content.trim(),

      category:
        formData.category,

      recipient_id:
        formData.recipientId,

      published_by:
        formData.publishedBy.trim()
        || currentUser.name,
    };

    try {

        if (editingNotice) {
          await updateOfficeNotice(
            editingNotice.id,
            finalData
          );

          await createNotification({
            title: "Office Notice Updated",
            message: `${currentUser?.name || "Admin"} updated notice: ${formData.title}`,
            type: "office_notice",
            recipient_role: "employee",
            actor_user_id: currentUser?.id || null,
          });
        } else {
          await createOfficeNotice(
            finalData
          );

          await createNotification({
            title: "New Office Notice Posted",
            message: `${currentUser?.name || "Admin"} posted notice: ${formData.title}`,
            type: "office_notice",
            recipient_role: "employee",
            actor_user_id: currentUser?.id || null,
          });
        }

      await fetchNotices();

      closeModal();

    } catch (error) {

      console.log(error);
    }
  };

  const handleEdit = (notice) => {
    setEditingNotice(notice);
    setFormData({
      title: notice.title || "",
      content: notice.content || "",
      category: notice.category || "Urgent",
      recipientId: "all",
      publishedBy:notice.published_by || "",
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {

    const confirmed =
      window.confirm(
        "Delete this notice?"
      );

    if (!confirmed) return;

    try {

        const deletedNotice = notices.find(
          (notice) => String(notice.id) === String(id)
        );

        await deleteOfficeNotice(
          id
        );

        await createNotification({
          title: "Office Notice Deleted",
          message: `${currentUser?.name || "Admin"} deleted notice: ${
            deletedNotice?.title || "Unknown notice"
          }`,
          type: "office_notice",
          recipient_role: "employee",
          actor_user_id: currentUser?.id || null,
        });

      await fetchNotices();

      if (
        viewNotice?.id === id
      ) {

        setViewNotice(null);
      }

    } catch (error) {

      console.log(error);
    }
  };

  const togglePin = async (
    notice
  ) => {

    try {

      await updateOfficeNotice(
        notice.id,
        {
          is_pinned:
            !notice.is_pinned,
        }
      );

      await fetchNotices();

      if (
        viewNotice?.id ===
        notice.id
      ) {

        setViewNotice({
          ...viewNotice,

          is_pinned:
            !notice.is_pinned,
        });
      }

    } catch (error) {

      console.log(error);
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
                className={`notice-card ${notice.is_pinned ? "notice-card-pinned" : ""}`}
              >
                <div className="notice-card-body">
                  <div className="notice-card-content">
                    <div className="notice-title-row">
                      <div className="notice-title-wrap">
                        {notice.is_pinned && (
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
                                notice.is_pinned ? "pinned" : ""
                              }`}
                          onClick={() => togglePin(notice)}
                          title={notice.is_pinned ? "Unpin" : "Pin"}
                        >
                          {notice.is_pinned ? (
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
                      </span>
                      <span>
                        <strong>By</strong> {notice.published_by}
                      </span>
                      <span>{formatDate(notice.created_at)}</span>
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
                        value={formData.recipientId}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            recipientId: e.target.value,
                          })
                        }
                      >

                        {
                          audienceOptions.map(
                            (option) => (

                              <option
                                key={option.id}
                                value={option.id}
                              >
                                {option.name}
                              </option>

                            )
                          )
                        }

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
                  {viewNotice.is_pinned && (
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
                    <p>
                            {
                              viewNotice
                                .office_notice_recipients
                                ?.length > 0

                                ? viewNotice
                                    .office_notice_recipients
                                    .map(
                                      (item) =>
                                        item.users?.name
                                    )
                                    .join(", ")

                                : "All Employees"
                            }
                    </p>
                  </div>

                  <div>
                    <h4>Published By</h4>
                    <p>{viewNotice.published_by || "N/A"}</p>
                  </div>

                  <div>
                    <h4>Date</h4>
                    <p>{formatDate(viewNotice.created_at)}</p>
                  </div>

                  <div>
                    <h4>Pinned</h4>
                    <p>{viewNotice.is_pinned ? "Yes" : "No"}</p>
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

export default AdminOfficeNotices;