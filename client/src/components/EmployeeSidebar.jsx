import "./Sidebar.css";

import {
  Link,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import { useState } from "react";

import ProfileModal
  from "./ProfileModal";
import {
  HiOutlineSquares2X2,
  HiOutlineUsers,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBell,
  HiOutlineChartBar,
  HiOutlineClipboardDocumentList,
  HiOutlineClipboardDocument,
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlineLockClosed,
} from "react-icons/hi2";

function EmployeeSidebar() {

  const location = useLocation();

  const [
    showProfileModal,
    setShowProfileModal,
  ] = useState(false);

  const { currentUser, logout } =
    useAuth();

  const isActive = (path) =>
    location.pathname === path;

  const handleLogout = () => {

    logout();

    window.location.href = "/login";
  };
  const handleProFeatureClick = () => {
    alert(
      "This feature will be available in the Pro version. Please upgrade to Pro to access it."
    );
  };

  return (
    <aside className="sidebar">

      <div>

        {/* BRAND */}

        <div className="sidebar-brand">

          <h1 className="sidebar-brand-title">
            Premier Trade
          </h1>

          <p className="sidebar-brand-subtitle">
            Syndicate
          </p>

        </div>

        <div className="sidebar-content">

          {/* MAIN */}

          <div className="sidebar-section">

            <p className="sidebar-section-title">
              Main
            </p>

            <div className="sidebar-menu">

              <button
                className="sidebar-link pro-feature-disabled"
                type="button"
                onClick={handleProFeatureClick}
              >
                <HiOutlineSquares2X2 size={20} />
                <span>Dashboard</span>

                <span className="pro-badge">PRO</span>
                <HiOutlineLockClosed
                  className="pro-lock-icon"
                  size={18}
                />
              </button>

            </div>

          </div>

          {/* WORK */}

          <div className="sidebar-section">

            <p className="sidebar-section-title">
              Work
            </p>

            <div className="sidebar-menu">
            <Link
              to="/attendance-history"
              className={`sidebar-link ${
                isActive("/attendance-history")
                  ? "sidebar-link-active"
                  : ""
              }`}
            >
              <HiOutlineClipboardDocumentList size={20} />

              <span>
                Attendance History
              </span>
            </Link>
            <Link
              to="/employee-visit-tracking"
              className={`sidebar-link ${
                isActive("/employee-visit-tracking")
                  ? "sidebar-link-active"
                  : ""
              }`}
            >
              <HiOutlineMapPin size={20} />

              <span>
                Visit Tracking
              </span>
            </Link>
              <Link
                to="/self-attendance"
                className={`sidebar-link ${
                  isActive("/self-attendance")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineUsers size={20} />

                <span>
                  Self Attendance
                </span>

              </Link>

              <Link
                to="/task-management"
                className={`sidebar-link ${
                  isActive("/task-management")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineClipboardDocument
                  size={20}
                />

                <span>
                  Organizational Projects
                </span>

              </Link>

              <Link
                to="/daily-task-list"
                className={`sidebar-link ${
                  isActive("/daily-task-list")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineClipboardDocumentList
                  size={20}
                />

                <span>
                  Daily Task List
                </span>

              </Link>

              <Link
                to="/monthly-tasks"
                className={`sidebar-link ${
                  isActive("/monthly-tasks")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineChartBar
                  size={20}
                />

                <span>
                  Monthly Task Report
                </span>

              </Link>

            </div>

          </div>

          {/* GENERAL */}

          <div className="sidebar-section">

            <p className="sidebar-section-title">
              General
            </p>

            <div className="sidebar-menu">

              <Link
                to="/leave-requests"
                className={`sidebar-link ${
                  isActive("/leave-requests")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineCalendarDays
                  size={20}
                />

                <span>
                  Leave Requests
                </span>

              </Link>

              <Link
                to="/notifications"
                className={`sidebar-link ${
                  isActive("/notifications")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineBell size={20} />

                <span>
                  Notifications
                </span>

              </Link>

              <Link
                to="/office-notices"
                className={`sidebar-link ${
                  isActive("/office-notices")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineBell size={20} />

                <span>
                  Office Notices
                </span>

              </Link>

            </div>

          </div>

        </div>

      </div>

      {/* FOOTER */}

      <div className="sidebar-footer">

          <div
            className="sidebar-user"
            onClick={() =>
                setShowProfileModal(true)
            }
            style={{ cursor: "pointer" }}
          > 
          <div className="sidebar-user-avatar">

            {currentUser?.name
              ?.split(" ")
              .map((part) => part[0])
              .join("")
              .slice(0, 2)
              .toUpperCase()}

          </div>

          <div>

            <h4>
              {currentUser?.name || "User"}
            </h4>

            <p>
              {currentUser?.role ||
                "Employee"}
            </p>

          </div>

        </div>

        <button
          className="sidebar-link sidebar-signout"
          type="button"
          onClick={handleLogout}
        >
          <HiOutlineArrowRightOnRectangle
            size={20}
          />

          <span>Sign Out</span>

        </button>

      </div>
      {
        showProfileModal && (
            <ProfileModal
            currentUser={currentUser}
            closeModal={() =>
                setShowProfileModal(false)
            }
            />
        )
    }
    </aside>
  );
}

export default EmployeeSidebar;