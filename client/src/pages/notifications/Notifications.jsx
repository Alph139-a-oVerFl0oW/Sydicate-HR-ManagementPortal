import "./Notifications.css";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {

  getNotifications,

  updateNotification,

  deleteNotification,

} from "../../api/notificationApi";
import {
  HiOutlineBell,
  HiOutlineTrash,
  HiOutlineCheck,
} from "react-icons/hi2";

function Notifications() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] =
    useState([]);

  const fetchNotifications = async () => {

    try {

      const data =
        await getNotifications();

      const visibleNotifications = Array.isArray(data)
        ? data.filter(
            (item) =>
              item.recipient_role === currentUser?.role ||
              item.recipient_role === "all" ||
              item.recipient_role === null
          )
        : [];

      setNotifications(visibleNotifications);

    } catch (error) {

      console.log(error);
    }
  };

  useEffect(() => {

    fetchNotifications();

  }, []);

  const markAllRead = async () => {

    try {

      await Promise.all(

        notifications.map((item) =>

          updateNotification(
            item.id,
            {
              read: true,
            }
          )
        )
      );

      fetchNotifications();

    } catch (error) {

      console.log(error);
    }
  };

  const markAsRead = async (id) => {

    try {

      await updateNotification(
        id,
        {
          read: true,
        }
      );

      fetchNotifications();

    } catch (error) {

      console.log(error);
    }
  };

  const handleDeleteNotification = async (id) => {

    try {

      await deleteNotification(id);

      fetchNotifications();

    } catch (error) {

      console.log(error);
    }
  };
  const handleNotificationClick = async (item) => {
    try {
      if (!item.read) {
        await updateNotification(item.id, {
          read: true,
        });
      }

      if (item.type === "daily_task") {
        navigate("/daily-task-list");
        return;
      }

      if (item.type === "project") {
        navigate("/task-management");
        return;
      }

      if (item.type === "office_notice") {
        navigate("/office-notices");
        return;
      }

      if (item.type === "leave_request") {
        navigate("/leave-requests");
        return;
      }
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="notifications-page">
      <Sidebar />

      <main className="notifications-main">
        <div className="notifications-header">
          <div>
            <h1>Notifications</h1>

            <p>
              Office notices, task updates &
              leave requests
            </p>
          </div>

          <button
            className="notifications-read-btn"
            onClick={markAllRead}
          >
            <HiOutlineCheck size={18} />
            Mark All Read
          </button>
        </div>

        <div className="notifications-list">
          {notifications.length === 0 ? (
            <div className="notifications-empty">
              <HiOutlineBell size={48} />

              <h3>No Notifications</h3>

              <p>
                Notifications will appear here
              </p>
            </div>
          ) : (
            notifications.map((item) => (
                <div
                  key={item.id}
                  className={`notification-card ${
                    item.read ? "read" : ""
                  }`}
                  onClick={() => handleNotificationClick(item)}
                  style={{ cursor: "pointer" }}
                >
                <div className="notification-left">
                  <div className="notification-icon">
                    <HiOutlineBell size={22} />
                  </div>

                  <div className="notification-content">
                    <div className="notification-top">
                      <h3>{item.title}</h3>

                      {!item.read && (
                        <span className="notification-dot"></span>
                      )}
                    </div>

                    <p>{item.message}</p>

                    <span className="notification-time">
                      {new Date(
                        item.created_at
                      ).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="notification-actions">
                  {!item.read && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(item.id);
                        }}
                      >
                      <HiOutlineCheck
                        size={18}
                      />
                    </button>
                  )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNotification(item.id);
                      }}
                    >
                    <HiOutlineTrash
                      size={18}
                    />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default Notifications;