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
  HiOutlineUserPlus,
  HiOutlineBuildingOffice2,
  HiOutlineIdentification,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCalendarDays,
  HiOutlineCurrencyDollar,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBell,
  HiOutlineChartBar,
  HiOutlineShieldCheck,
  HiOutlineClipboardDocumentList,
  HiOutlineClipboardDocument,
  HiOutlinePresentationChartLine,
  HiOutlineCog6Tooth,
  HiOutlineMapPin,
  HiOutlineLockClosed,
} from "react-icons/hi2";

function AdminSidebar() {
  const location = useLocation();

  
  const [
    showProfileModal,
    setShowProfileModal,
  ] = useState(false);
  const { currentUser, logout } = useAuth();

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
              <Link
                to="/dashboard"
                className={`sidebar-link ${
                  isActive("/dashboard")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineSquares2X2 size={20} />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>

          {/* PEOPLE */}

          <div className="sidebar-section">
            <p className="sidebar-section-title">
              People
            </p>

            <div className="sidebar-menu">

              <Link
                to="/employees"
                className={`sidebar-link ${
                  location.pathname.startsWith(
                    "/employees"
                  ) &&
                  !isActive("/employees/add")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineUsers size={20} />
                <span>Employees</span>
              </Link>

              <Link
                to="/employees/add"
                className={`sidebar-link ${
                  isActive("/employees/add")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineUserPlus size={20} />
                <span>Add Employee</span>
              </Link>

              <Link
                to="/departments"
                className={`sidebar-link ${
                  isActive("/departments")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineBuildingOffice2
                  size={20}
                />

                <span>Departments</span>
              </Link>

              <Link
                to="/contact-list"
                className={`sidebar-link ${
                  isActive("/contact-list")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineIdentification
                  size={20}
                />

                <span>Contact List</span>
              </Link>
            </div>
          </div>

          {/* OPERATIONS */}

          <div className="sidebar-section">
            <p className="sidebar-section-title">
              Operations
            </p>

            <div className="sidebar-menu">

              <Link
                to="/attendance"
                className={`sidebar-link ${
                  isActive("/attendance")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineClipboardDocumentCheck
                  size={20}
                />

                <span>Attendance</span>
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
                <span>Self Attendance</span>
              </Link>
              <Link
                to="/visit-tracking"
                className={`sidebar-link ${
                  isActive("/visit-tracking")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineMapPin size={20} />

                <span>Visit Tracking</span>
              </Link>
            </div>
          </div>

          {/* TASK TRACKING */}

          <div className="sidebar-section">
            <p className="sidebar-section-title">
              Task Tracking
            </p>

            <div className="sidebar-menu">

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

                <span>Daily Task List</span>
              </Link>

              <Link
                to="/monthly-tasks"
                className={`sidebar-link ${
                  isActive("/monthly-tasks")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineChartBar size={20} />

                <span>
                  Monthly Task Overview
                </span>
              </Link>
            </div>
          </div>

          {/* FINANCE */}

          <div className="sidebar-section">
            <p className="sidebar-section-title">
              Finance
            </p>

            <div className="sidebar-menu">

            <button
                className="sidebar-link pro-feature-disabled"
                type="button"
                onClick={handleProFeatureClick}
              >
                <HiOutlinePresentationChartLine size={20} />
                <span>Salary Overview</span>

                <span className="pro-badge">PRO</span>
                <HiOutlineLockClosed className="pro-lock-icon" size={18} />
            </button>

            <button
              className="sidebar-link pro-feature-disabled"
              type="button"
              onClick={handleProFeatureClick}
            >
              <HiOutlineCurrencyDollar size={20} />
              <span>Payroll</span>

              <span className="pro-badge">PRO</span>
              <HiOutlineLockClosed className="pro-lock-icon" size={18} />
            </button>

              <Link
                to="/sales-calculator"
                className={`sidebar-link ${
                  isActive("/sales-calculator")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineChartBar size={20} />

                <span>Sales Calculator</span>
              </Link>
            </div>
          </div>

          {/* ADMIN */}

          <div className="sidebar-section">
            <p className="sidebar-section-title">
              Admin
            </p>

            <div className="sidebar-menu">

              <Link
                to="/user-management"
                className={`sidebar-link ${
                  isActive("/user-management")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineShieldCheck size={20} />
                <span>User Management</span>
              </Link>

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

                <span>Leave Requests</span>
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
                to="/notifications"
                className={`sidebar-link ${
                  isActive("/notifications")
                    ? "sidebar-link-active"
                    : ""
                }`}
              >
                <HiOutlineBell size={20} />

                <span>Notifications</span>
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

                <span>Office Notices</span>
              </Link>
              <button
                className="sidebar-link pro-feature-disabled"
                type="button"
                onClick={handleProFeatureClick}
              >
                <HiOutlineChartBar size={20} />
                <span>Reports</span>

                <span className="pro-badge">PRO</span>
                <HiOutlineLockClosed className="pro-lock-icon" size={18} />
              </button>
              <Link
                  to="/office-setup"
                  className={`sidebar-link ${
                    isActive("/office-setup")
                      ? "sidebar-link-active"
                      : ""
                  }`}
                >
                <HiOutlineCog6Tooth size={20} />

                <span>Office Setup</span>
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
              {currentUser?.role || "Employee"}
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

export default AdminSidebar;