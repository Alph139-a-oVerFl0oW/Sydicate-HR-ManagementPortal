import "./Notifications.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useState } from "react";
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
  const [notifications, setNotifications] =
    useState([]);

  const fetchNotifications = async () => {

    try {

      const data =
        await getNotifications();

      setNotifications(data);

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
                      onClick={() =>
                        markAsRead(item.id)
                      }
                    >
                      <HiOutlineCheck
                        size={18}
                      />
                    </button>
                  )}

                  <button
                    onClick={() =>
                      handleDeleteNotification(item.id)
                    }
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