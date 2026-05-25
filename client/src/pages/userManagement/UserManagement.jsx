import "./UserManagement.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import { getEmployees } from "../../api/employeeApi";
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineXMark,
  HiOutlineEnvelope,
} from "react-icons/hi2";

const MAX_USERS = 15;

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [
    employeeList,
    setEmployeeList
  ] = useState([]);
  const [showModal, setShowModal] =
    useState(false);

  const [editingUser, setEditingUser] =
    useState(null);

  const [formData, setFormData] =
    useState({
      name: "",
      username: "",
      password: "",
      email: "",
      role: "employee",
      employee_id: "",
    });

    useEffect(() => {

      fetchUsers();
      fetchEmployees();
    }, []);

    const fetchUsers = async () => {

      try {

        const response =
          await fetch(
            "http://localhost:5001/api/users"
          );

        const data =
          await response.json();

        setUsers(
          Array.isArray(data)
            ? data
            : []
        );

      } catch (error) {

        console.log(error);
      }
    };

    const fetchEmployees = async () => {

      try {

        const employeeData =
          await getEmployees();

        setEmployeeList(employeeData);

      } catch (error) {

        console.log(error);

        setEmployeeList([]);
      }
    };
  

  const admins = users.filter(
    (user) => user.role === "admin"
  );

  const employeeUsers = users.filter(
    (user) => user.role === "employee"
  );
  const assignedEmployeeIds =
    users
      .filter(
        (user) =>
          user.employee_id
      )
      .map(
        (user) =>
          user.employee_id
      );
      const availableEmployees =
        employeeList.filter(
    (employee) => {

      /* allow currently selected employee during edit */

      if (
        editingUser?.employee_id ===
        employee.id
      ) {
        return true;
      }

      return !assignedEmployeeIds.includes(
        employee.id
      );
    }
  );
  const slotsUsed =
  employeeUsers.length;

  const resetForm = () => {
    setFormData({
      name: "",
      username: "",
      password: "",
      email: "",
      role: "employee",
      employee_id: "",
    });

    setEditingUser(null);
  };

  const openCreateModal = () => {
    if (employeeUsers.length >= MAX_USERS) {
      alert(
        `Maximum ${MAX_USERS} employee accounts allowed`
      );

      return;
    }

    resetForm();
    setShowModal(true);
  };

  const handleEdit = (user) => {
    setEditingUser(user);

    setFormData({
      name: user.name || "",
      username: user.username || "",
      email: user.email || "",
      role: user.role || "employee",
      employee_id:
          user.employee_id || "",
    });

    setShowModal(true);
  };

  const handleDelete = async (id) => {

    const user = users.find(
      (item) => item.id === id
    );

    if (user?.role === "admin") {

      alert(
        "Admin account cannot be deleted"
      );

      return;
    }

    const confirmed =
      window.confirm(
        "Delete this employee account?"
      );

    if (!confirmed) return;

    try {

      await fetch(
        `http://localhost:5001/api/users/${id}`,
        {
          method: "DELETE",
        }
      );

      await fetchUsers();

    } catch (error) {

      console.log(error);
    }
  };
  const handleSubmit = async (e) => {

      e.preventDefault();

      if (
        !formData.name.trim() ||
        !formData.username.trim() ||
        (
          !editingUser &&
          !formData.password.trim()
        )
      ) {

        alert(
          "Please fill all required fields"
        );

        return;
      }

      try {

        const url = editingUser

          ? `http://localhost:5001/api/users/${editingUser.id}`

          : "http://localhost:5001/api/users";

        const method =
          editingUser
            ? "PUT"
            : "POST";

        const bodyData =
          editingUser

            ? {
                name:
                  formData.name,

                email:
                  formData.email,

                employee_id:
                  formData.employee_id || null,
              }

            : {
                name:
                  formData.name,

                username:
                  formData.username,

                password:
                  formData.password,

                email:
                  formData.email,

                role:
                  "employee",

                employee_id:
                  formData.employee_id || null,
              };

        const response =
          await fetch(
            url,
            {
              method,

              headers: {
                "Content-Type":
                  "application/json",
              },

              body: JSON.stringify(
                bodyData
              ),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {

          alert(data);

          return;
        }

        await fetchUsers();

        setShowModal(false);

        resetForm();

      } catch (error) {

        console.log(error);

        alert(
          "Operation failed"
        );
      }
  };

  const formatDate = (dateValue) => {
    return new Date(dateValue).toLocaleDateString(
      "en-US",
      {
        month: "short",
        day: "numeric",
        year: "numeric",
      }
    );
  };

  const getInitials = (name) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  return (
    <div className="user-page">
      <Sidebar />

      <main className="user-main">
        <div className="user-header">
          <div>
            <h1>User Management</h1>

            <p>
              Manage employee accounts
            </p>
          </div>

          <button
            className="user-add-btn"
            onClick={openCreateModal}
          >
            <HiOutlinePlus size={17} />
            Add User
          </button>
        </div>

        <div className="user-stats-grid">
          <div className="user-stat-card">
            <h2>{users.length}</h2>
            <p>Total Accounts</p>
          </div>

          <div className="user-stat-card blue">
            <h2>{employeeUsers.length}</h2>
            <p>Employees</p>
          </div>

          <div className="user-stat-card orange">
            <h2>{admins.length}</h2>
            <p>Admins</p>
          </div>

          <div className="user-stat-card green">
            <h2>
              {slotsUsed}/{MAX_USERS}
            </h2>

            <p>User Slots Used</p>
          </div>
        </div>

        <div className="user-table">
          <div className="user-table-header">
            <h3>All Accounts</h3>
          </div>

          <div className="user-list">
            {users.map((user) => (
              <div
                className="user-card"
                key={user.id}
              >
                <div className="user-left">
                  <div className="user-avatar">
                    {getInitials(user.name)}
                  </div>

                  <div className="user-info">

                      <h4>
                        {user.name}
                      </h4>

                      <span className="user-username">
                        Username: {user.username}
                      </span>

                      <p className="user-email">
                        <HiOutlineEnvelope
                          size={14}
                        />

                        {user.email ||
                          "No email"}
                      </p>

                  </div>
                </div>

                <div className="user-right">
                  <span
                    className={`user-role ${
                      user.role
                    }`}
                  >
                    {user.role}
                  </span>

                  <span className="user-date">
                    Joined{" "}
                    {formatDate(
                      user.created_at
                    )}
                  </span>

                  <span className="user-status">
                    Active
                  </span>

                  <button
                    className="user-icon-btn"
                    onClick={() =>
                      handleEdit(user)
                    }
                  >
                    <HiOutlinePencil
                      size={17}
                    />
                  </button>

                  {user.role !==
                    "admin" && (
                    <button
                      className="user-icon-btn delete"
                      onClick={() =>
                        handleDelete(
                          user.id
                        )
                      }
                    >
                      <HiOutlineTrash
                        size={17}
                      />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="user-guide">
          <h3>How it works</h3>

          <ul>
            <li>
              Only Admin can create
              employee accounts.
            </li>

            <li>
              Employees cannot register
              by themselves.
            </li>

            <li>
              Admin gives username and
              password to employees.
            </li>

            <li>
              Employees can change
              password after login.
            </li>

            <li>
              Employee accounts stay
              connected to admin account.
            </li>
            <li>
              Usernames cannot be changed after an account has been created.
            </li>
            <li>
              For security reasons, administrators cannot view user passwords after account creation.
            </li>
            <li>
              The Daily Task List feature will only function when an employee has been assigned to a user account.
            </li>
            <li>
              Each employee can only be assigned to one user account at a time.
            </li>
          </ul>
        </div>

        {showModal && (
          <div className="user-modal-overlay">
            <div className="user-modal">
              <div className="user-modal-header">
                <h2>
                  {editingUser
                    ? "Edit Account"
                    : "Create Employee Account"}
                </h2>

                <button
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                >
                  <HiOutlineXMark
                    size={23}
                  />
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="user-form-group">
                  <label>Full Name</label>

                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        name:
                          e.target.value,
                      })
                    }
                  />
                </div>
                  {
                    formData.role !== "admin" && (

                      <div className="user-form-group">

                        <label>
                          Assign Employee
                        </label>

                        <select
                          value={
                            formData.employee_id
                          }

                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              employee_id:
                                e.target.value,
                            })
                          }
                        >

                          <option value="">
                            No Employee
                          </option>

                          {
                            availableEmployees.map(
                              (employee) => (

                                <option
                                  key={employee.id}
                                  value={employee.id}
                                >
                                  {employee.name}
                                </option>

                              )
                            )
                          }

                        </select>
                      </div>

                    )
                  }
                <div className="user-form-group">
                  <label>Username</label>

                  <input
                    type="text"
                    value={
                      formData.username
                    }

                    disabled={editingUser}

                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        username:
                          e.target.value,
                      })
                    }
                  />
                </div>

                  {
                    !editingUser && (

                      <div className="user-form-group">

                        <label>Password</label>

                        <input
                          type="text"
                          value={
                            formData.password
                          }

                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              password:
                                e.target.value,
                            })
                          }
                        />

                      </div>

                    )
                  }

                <div className="user-form-group">
                  <label>Email</label>

                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email:
                          e.target.value,
                      })
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="user-submit-btn"
                >
                  {editingUser
                    ? "Save Changes"
                    : "Create User"}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default UserManagement;