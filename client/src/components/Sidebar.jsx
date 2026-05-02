import "./Sidebar.css";
import { Link, useLocation } from "react-router-dom";
import {
  HiOutlineSquares2X2,
  HiOutlineUsers,
  HiOutlineUserPlus,
  HiOutlineBuildingOffice2,
  HiOutlineIdentification,
  HiOutlineClipboardDocumentCheck,
  HiOutlineCalendarDays,
  HiOutlineMapPin,
  HiOutlinePaperAirplane,
  HiOutlineCurrencyDollar,
  HiOutlineArrowRightOnRectangle,
  HiOutlineBell,
  HiOutlineChartBar,
  HiOutlineShieldCheck,
  HiOutlineClipboardDocumentList,
  HiOutlineClipboardDocument,
  HiOutlinePresentationChartLine,
} from "react-icons/hi2";

function Sidebar() {
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <aside className="sidebar">
      <div>
        <div className="sidebar-brand">
          <h1 className="sidebar-brand-title">Premier Trade</h1>
          <p className="sidebar-brand-subtitle">Syndicate</p>
        </div>

        <div className="sidebar-content">
          <div className="sidebar-section">
            <p className="sidebar-section-title">Main</p>
            <div className="sidebar-menu">
              <Link
                to="/dashboard"
                className={`sidebar-link ${
                  isActive("/dashboard") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineSquares2X2 size={20} />
                <span>Dashboard</span>
              </Link>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">People</p>
            <div className="sidebar-menu">
              <Link
                to="/employees"
                className={`sidebar-link ${
                  location.pathname.startsWith("/employees") &&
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
                  isActive("/employees/add") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineUserPlus size={20} />
                <span>Add Employee</span>
              </Link>

              <Link
                to="/departments"
                className={`sidebar-link ${
                  isActive("/departments") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineBuildingOffice2 size={20} />
                <span>Departments</span>
              </Link>

              <button className="sidebar-link" type="button">
                <HiOutlineIdentification size={20} />
                <span>Contact List</span>
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">Operations</p>
            <div className="sidebar-menu">
              <Link
                to="/attendance"
                className={`sidebar-link ${
                  isActive("/attendance") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineClipboardDocumentCheck size={20} />
                <span>Attendance</span>
              </Link>

              <Link
                to="/self-attendance"
                className={`sidebar-link ${
                  isActive("/self-attendance") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineUsers size={20} />
                <span>Self Attendance</span>
              </Link>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">Task Tracking</p>
            <div className="sidebar-menu">
              <Link
                to="/task-management"
                className={`sidebar-link ${
                  isActive("/task-management") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineClipboardDocument size={20} />
                <span>Organizational Projects</span>
              </Link>

              <Link
                to="/daily-task-list"
                className={`sidebar-link ${
                  isActive("/daily-task-list") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineClipboardDocumentList size={20} />
                <span>Daily Task List</span>
              </Link>

              <Link
                to="/monthly-tasks"
                className={`sidebar-link ${
                  isActive("/monthly-tasks") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineChartBar size={20} />
                <span>Monthly Task Overview</span>
              </Link>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">Finance</p>
            <div className="sidebar-menu">
              <button className="sidebar-link" type="button">
                <HiOutlinePresentationChartLine size={20} />
                <span>Salary Overview</span>
              </button>

              <button className="sidebar-link" type="button">
                <HiOutlineCurrencyDollar size={20} />
                <span>Payroll</span>
              </button>

              <Link
                to="/sales-calculator"
                 className={`sidebar-link ${
                  isActive("/sales-calculator") ? "sidebar-link-active" : ""
                }`}
              >
              <HiOutlineChartBar size={20} />
              <span>Sales Calculator</span>
             </Link>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">Admin</p>
            <div className="sidebar-menu">
              <button className="sidebar-link" type="button">
                <HiOutlineShieldCheck size={20} />
                <span>User Management</span>
              </button>

              <Link
                to="/leave-requests"
                className={`sidebar-link ${
                  isActive("/leave-requests") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineCalendarDays size={20} />
                <span>Leave Requests</span>
              </Link>

              <button className="sidebar-link" type="button">
                <HiOutlineMapPin size={20} />
                <span>Visit Tracking</span>
              </button>

              <button className="sidebar-link" type="button">
                <HiOutlinePaperAirplane size={20} />
                <span>TA &amp; DA</span>
              </button>
            </div>
          </div>

          <div className="sidebar-section">
            <p className="sidebar-section-title">General</p>
            <div className="sidebar-menu">
              <button className="sidebar-link" type="button">
                <HiOutlineBell size={20} />
                <span>Notifications</span>
              </button>

              <Link
                to="/office-notices"
                className={`sidebar-link ${
                  isActive("/office-notices") ? "sidebar-link-active" : ""
                }`}
              >
                <HiOutlineBell size={20} />
                <span>Office Notices</span>
              </Link>

              <Link
                 to="/reports"
                  className={`sidebar-link ${
                  isActive("/reports") ? "sidebar-link-active" : ""
              }`}
              >
              <HiOutlineChartBar size={20} />
              <span>Reports</span>
             </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">WM</div>
          <div>
            <h4>wasik mahir</h4>
            <p>Admin</p>
          </div>
        </div>

        <button className="sidebar-link sidebar-signout" type="button">
          <HiOutlineArrowRightOnRectangle size={20} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;