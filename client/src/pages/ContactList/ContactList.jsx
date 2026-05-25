import "./ContactList.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useState } from "react";
import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
} from "../../api/contactApi";
import {
  HiOutlinePlus,
  HiOutlineMagnifyingGlass,
  HiOutlineEnvelope,
  HiOutlinePhone,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";

function ContactList() {
    const [contacts, setContacts] = useState([]);

    useEffect(() => {

      fetchContacts();

    }, []);

    const fetchContacts = async () => {

      try {

        const data = await getContacts();

        setContacts(data);

      } catch (error) {

        console.log(error);
      }
    };

  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("All");

  const [showModal, setShowModal] = useState(false);

  const [selectedContact, setSelectedContact] =
    useState(null);

  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "Employee",
    email: "",
    phone: "",
    designation: "",
    company: "",
    department: "",
    notes: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "Employee",
      email: "",
      phone: "",
      designation: "",
      company: "",
      department: "",
      notes: "",
    });

    setEditingId(null);
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    if (!formData.name.trim()) return;

    try {

      if (editingId) {

        await updateContact(
          editingId,
          formData
        );

      } else {

        await createContact(formData);
      }

      await fetchContacts();

      resetForm();

      setShowModal(false);

    } catch (error) {

      console.log(error);

      alert("Failed to save contact");
    }
  };

  const handleDelete = async (id) => {

    try {

      await deleteContact(id);

      await fetchContacts();

    } catch (error) {

      console.log(error);

      alert("Failed to delete contact");
    }
  };

  const handleEdit = (contact) => {
    setFormData(contact);
    setEditingId(contact.id);
    setShowModal(true);
  };

  const filteredContacts = contacts.filter(
    (contact) => {
      const matchesSearch =
        contact.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        contact.email
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesType =
        filterType === "All" ||
        contact.type === filterType;

      return matchesSearch && matchesType;
    }
  );

  return (
    <div className="contact-page">
      <Sidebar />

      <main className="contact-main">
        <div className="contact-header">
          <div>
            <h1 className="contact-title">
              Contact List
            </h1>

            <p className="contact-subtitle">
              {contacts.length} contacts
            </p>
          </div>

          <button
            className="contact-add-btn"
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
          >
            <HiOutlinePlus size={18} />
            Add Contact
          </button>
        </div>

        <div className="contact-toolbar">
          <div className="contact-search">
            <HiOutlineMagnifyingGlass
              size={18}
              className="contact-search-icon"
            />

            <input
              type="text"
              placeholder="Search contacts..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />
          </div>

          <div className="contact-select-wrapper">
            <select
              className="contact-select"
              value={filterType}
              onChange={(e) =>
                setFilterType(e.target.value)
              }
            >
              <option value="All">
                All Types
              </option>

              <option value="Employee">
                Employee
              </option>

              <option value="Client">
                Client
              </option>

              <option value="Vendor">
                Vendor
              </option>

              <option value="Partner">
                Partner
              </option>

              <option value="Other">
                Other
              </option>
            </select>
          </div>
        </div>

        {filteredContacts.length === 0 ? (
          <div className="contact-empty">
            <h3>No contacts found</h3>

            <p>
              Add your first contact to get
              started.
            </p>
          </div>
        ) : (
          <div className="contact-grid">
            {filteredContacts.map((contact) => (
              <div
                className="contact-card"
                key={contact.id}
                onClick={() =>
                  setSelectedContact(contact)
                }
              >
                <div className="contact-card-top">
                  <div className="contact-avatar">
                    {contact.name
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="contact-actions">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEdit(contact);
                      }}
                    >
                      <HiOutlinePencilSquare
                        size={18}
                      />
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(contact.id);
                      }}
                    >
                      <HiOutlineTrash
                        size={18}
                      />
                    </button>
                  </div>
                </div>

                <h3>{contact.name}</h3>

                <div className="contact-badge">
                  {contact.type}
                </div>

                <div className="contact-info">
                  {contact.email && (
                    <p>
                      <HiOutlineEnvelope
                        size={16}
                      />
                      {contact.email}
                    </p>
                  )}

                  {contact.phone && (
                    <p>
                      <HiOutlinePhone
                        size={16}
                      />
                      {contact.phone}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* CONTACT DETAILS MODAL */}

      {selectedContact && (
        <div
          className="contact-details-overlay"
          onClick={() =>
            setSelectedContact(null)
          }
        >
          <div
            className="contact-details-box"
            onClick={(e) =>
              e.stopPropagation()
            }
          >
            <button
              className="contact-details-close"
              onClick={() =>
                setSelectedContact(null)
              }
            >
              <HiOutlineXMark size={20} />
            </button>

            <div className="contact-details-avatar">
              {selectedContact.name
                .charAt(0)
                .toUpperCase()}
            </div>

            <h2>{selectedContact.name}</h2>

            <div className="contact-details-badge">
              {selectedContact.type}
            </div>

            <div className="contact-details-info">
              {selectedContact.email && (
                <div className="details-item">
                  <span>Email</span>

                  <p>
                    {selectedContact.email}
                  </p>
                </div>
              )}

              {selectedContact.phone && (
                <div className="details-item">
                  <span>Phone</span>

                  <p>
                    {selectedContact.phone}
                  </p>
                </div>
              )}

              {selectedContact.designation && (
                <div className="details-item">
                  <span>Designation</span>

                  <p>
                    {
                      selectedContact.designation
                    }
                  </p>
                </div>
              )}

              {selectedContact.company && (
                <div className="details-item">
                  <span>Company</span>

                  <p>
                    {selectedContact.company}
                  </p>
                </div>
              )}

              {selectedContact.department && (
                <div className="details-item">
                  <span>Department</span>

                  <p>
                    {
                      selectedContact.department
                    }
                  </p>
                </div>
              )}

              {selectedContact.notes && (
                <div className="details-item">
                  <span>Notes</span>

                  <p>
                    {selectedContact.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD / EDIT MODAL */}

      {showModal && (
        <div className="contact-modal">
          <div className="contact-modal-box">
            <button
              className="contact-close-btn"
              onClick={() => {
                setShowModal(false);
                resetForm();
              }}
            >
              <HiOutlineXMark size={24} />
            </button>

            <h2>
              {editingId
                ? "Edit Contact"
                : "Add Contact"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="contact-form-grid">
                <div className="contact-form-group">
                  <label>Name *</label>

                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="contact-form-group">
                  <label>Type</label>

                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <option>Employee</option>

                    <option>Client</option>

                    <option>Vendor</option>

                    <option>Partner</option>

                    <option>Other</option>
                  </select>
                </div>

                <div className="contact-form-group">
                  <label>Email</label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-form-group">
                  <label>Phone</label>

                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-form-group">
                  <label>
                    Designation
                  </label>

                  <input
                    type="text"
                    name="designation"
                    value={
                      formData.designation
                    }
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-form-group">
                  <label>Company</label>

                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-form-group full">
                  <label>
                    Department
                  </label>

                  <input
                    type="text"
                    name="department"
                    value={
                      formData.department
                    }
                    onChange={handleChange}
                  />
                </div>

                <div className="contact-form-group full">
                  <label>Notes</label>

                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="contact-submit-btn"
              >
                {editingId
                  ? "Update Contact"
                  : "Add Contact"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default ContactList;