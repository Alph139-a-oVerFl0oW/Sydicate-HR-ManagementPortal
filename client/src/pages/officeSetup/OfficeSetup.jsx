import "./OfficeSetup.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useState } from "react";
import {
  HiOutlineClock,
  HiOutlineGlobeAlt,
  HiOutlineMapPin,
  HiOutlineBookmarkSquare,
  HiOutlineBuildingOffice2,
  HiOutlineCalendarDays,
} from "react-icons/hi2";

import {
  getOfficeSetup,
  updateOfficeSetup,
} from "../../api/officeSetupApi";

const weekDays = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

function OfficeSetup() {
  const [setup, setSetup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    loadOfficeSetup();
  }, []);

  const loadOfficeSetup = async () => {
    try {
      const data = await getOfficeSetup();
      setSetup(data);
    } catch (error) {
      console.log(error);
      alert(
            error.response?.data?.message ||
            "Failed to save office setup"
            );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setSetup((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSave = async () => {
    try {
        const updated = await updateOfficeSetup(setup);
        setSetup(updated);
        setIsEditing(false);
        alert("Office setup saved successfully");
    } catch (error) {
        console.log(error);
        alert(
        error.response?.data?.message ||
        "Failed to save office setup"
        );
    }
  };

  if (loading) {
    return (
      <div className="office-setup-page">
        <Sidebar />
        <main className="office-setup-main">
          <p>Loading office setup...</p>
        </main>
      </div>
    );
  }
    if (!isEditing) {
    return (
        <div className="office-setup-page">
        <Sidebar />

        <main className="office-setup-main">
            <div className="office-setup-header office-setup-header-row">
            <div>
                <h1>Office Setup</h1>
                <p>Company-wide attendance rules and office configuration.</p>
            </div>

            <button
                className="office-setup-edit-btn"
                onClick={() => setIsEditing(true)}
            >
                Edit Setup
            </button>
            </div>

            <div className="office-setup-view-grid">
            <div className="office-setup-view-card">
                <div className="office-setup-view-title">
                <div className="office-setup-view-icon blue">
                    <HiOutlineBuildingOffice2 />
                </div>
                <h3>Company Name</h3>
                </div>

                <h2>{setup?.company_name || "Company Name"}</h2>
                <p>Company name shown across the system.</p>
            </div>

            <div className="office-setup-view-card">
                <div className="office-setup-view-title">
                <div className="office-setup-view-icon purple">
                    <HiOutlineGlobeAlt />
                </div>
                <h3>App Timezone</h3>
                </div>

                <h2>{setup?.app_timezone}</h2>
                <p>Attendance date and time will follow this timezone.</p>
            </div>

            <div className="office-setup-view-card">
                <div className="office-setup-view-title">
                <div className="office-setup-view-icon orange">
                    <HiOutlineClock />
                </div>
                <h3>Office Time</h3>
                </div>

                <div className="office-setup-view-details">
                <div>
                    <span>Start Time</span>
                    <p>{setup?.office_start_time}</p>
                </div>

                <div>
                    <span>End Time</span>
                    <p>{setup?.office_end_time}</p>
                </div>

                <div>
                    <span>Late After</span>
                    <p>{setup?.late_after_minutes} Minutes</p>
                </div>

                <div>
                    <span>Half Day</span>
                    <p>{setup?.half_day_hours} Hours</p>
                </div>
                </div>
            </div>

            <div className="office-setup-view-card">
                <div className="office-setup-view-title">
                <div className="office-setup-view-icon green">
                    <HiOutlineCalendarDays />
                </div>
                <h3>Working Days</h3>
                </div>

                <div className="office-setup-days-active-view">
                {setup?.working_days?.map((day) => (
                    <span key={day}>{day}</span>
                ))}
                </div>

                <p className="office-setup-view-note">
                Unselected days will be treated as weekend/overtime days later.
                </p>
            </div>

            <div className="office-setup-view-card full">
                <div className="office-setup-view-title">
                <div className="office-setup-view-icon red">
                    <HiOutlineMapPin />
                </div>
                <h3>Office Location</h3>
                </div>

                <p>{setup?.office_location || "No office address added"}</p>
            </div>
            </div>
        </main>
        </div>
    );
    }
  return (
    <div className="office-setup-page">
      <Sidebar />

      <main className="office-setup-main">
        <div className="office-setup-header">
          <h1>Office Setup</h1>
          <p>
            Configure company-wide attendance rules, timezone and office location.
          </p>
        </div>

        <div className="office-setup-grid">
            <div className="office-setup-card">
                <div className="office-setup-card-title">
                    <HiOutlineBuildingOffice2 />
                    <h2>Company Name</h2>
                </div>

                <div className="office-setup-field">

                    <input
                    type="text"
                    value={setup?.company_name || ""}
                    placeholder="Premier Trade Syndicate"
                    onChange={(e) =>
                        handleChange(
                        "company_name",
                        e.target.value
                        )
                    }
                    />

                    <p className="office-setup-note">
                    This name will be shown in the sidebar later.
                    </p>
                </div>
            </div>
                    <div className="office-setup-card">
            <div className="office-setup-card-title">
              <HiOutlineGlobeAlt />
              <h2>App Timezone</h2>
            </div>

            <div className="office-setup-field">
              <label>Timezone Used By App</label>
              <select
                value={setup?.app_timezone || "Asia/Dhaka"}
                onChange={(e) =>
                  handleChange("app_timezone", e.target.value)
                }
              >
                {Intl.supportedValuesOf("timeZone").map((timezone) => (
                <option key={timezone} value={timezone}>
                    {timezone}
                </option>
                ))}
              </select>

              <p className="office-setup-note">
                Attendance dates and self check-in time will follow this timezone.
              </p>
            </div>
          </div>
          <div className="office-setup-card">
            <div className="office-setup-card-title">
              <HiOutlineClock />
              <h2>Office Time</h2>
            </div>

            <div className="office-setup-form-grid">
              <div className="office-setup-field">
                <label>Office Start Time</label>
                <input
                  type="text"
                  value={setup?.office_start_time || ""}
                  placeholder="10:00 AM"
                  onChange={(e) =>
                    handleChange("office_start_time", e.target.value)
                  }
                />
              </div>

              <div className="office-setup-field">
                <label>Office End Time</label>
                <input
                  type="text"
                  value={setup?.office_end_time || ""}
                  placeholder="5:00 PM"
                  onChange={(e) =>
                    handleChange("office_end_time", e.target.value)
                  }
                />
              </div>

              <div className="office-setup-field">
                <label>Late After</label>
                <input
                  type="number"
                  min="0"
                  value={setup?.late_after_minutes || ""}
                  onChange={(e) =>
                    handleChange("late_after_minutes", e.target.value)
                  }
                />
                <span>Minutes</span>
              </div>

              <div className="office-setup-field">
                <label>Half Day Duration</label>
                <input
                  type="number"
                  min="1"
                  step="0.5"
                  value={setup?.half_day_hours || ""}
                  onChange={(e) =>
                    handleChange("half_day_hours", e.target.value)
                  }
                />
                <span>Hours</span>
              </div>
            </div>
          </div>
          <div className="office-setup-card">
            <div className="office-setup-card-title">
                <HiOutlineCalendarDays />
                <h2>Working Days</h2>
            </div>
            <div className="office-working-days-modern">
            {weekDays.map((day) => {
                const isSelected =
                setup?.working_days?.includes(day);

                return (
                <button
                    type="button"
                    key={day}
                    className={`office-day-card ${
                    isSelected ? "active" : ""
                    }`}
                    onClick={() => {
                    const currentDays =
                        setup?.working_days || [];

                    if (isSelected) {
                        handleChange(
                        "working_days",
                        currentDays.filter(
                            (item) => item !== day
                        )
                        );
                    } else {
                        handleChange(
                        "working_days",
                        [...currentDays, day]
                        );
                    }
                    }}
                >
                    <h3>{day.charAt(0)}</h3>

                    <span>
                    {day.slice(0, 3)}
                    </span>
                </button>
                );
            })}
            </div>

            <p className="office-working-days-count">
            {setup?.working_days?.length || 0} working days selected:
            {" "}
            {setup?.working_days?.join(", ")}
            </p>

            <p className="office-setup-note">
                Unselected days will be treated as weekend/overtime days later.
            </p>
          </div>

          <div className="office-setup-card full">
            <div className="office-setup-card-title">
              <HiOutlineMapPin />
              <h2>Office Location</h2>
            </div>

            <div className="office-setup-field">
              <label>Office Address</label>
              <textarea
                value={setup?.office_location || ""}
                placeholder="Enter official office address"
                onChange={(e) =>
                  handleChange("office_location", e.target.value)
                }
              />

              <p className="office-setup-note">
                Later this address will be used to compare employee check-in location.
              </p>
            </div>
          </div>
        </div>

        <button className="office-setup-save-btn" onClick={handleSave}>
          <HiOutlineBookmarkSquare size={22} />
          Save Office Setup
        </button>
      </main>
    </div>
  );
}

export default OfficeSetup;