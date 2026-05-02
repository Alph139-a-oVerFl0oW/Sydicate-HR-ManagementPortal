import "./SelfAttendance.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useMemo, useState } from "react";
import {
  HiOutlineClock,
  HiOutlineArrowRightOnRectangle,
  HiOutlineCheckCircle,
  HiOutlineMapPin,
} from "react-icons/hi2";

const CURRENT_USER_NAME = "wasik mahir";
const CURRENT_USER_ID = "admin-wasik-mahir";

const getStoredArray = (key) => {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data.filter(Boolean) : [];
  } catch {
    return [];
  }
};

function SelfAttendance() {
  const [now, setNow] = useState(new Date());
  const [records, setRecords] = useState([]);
  const [locationStatus, setLocationStatus] = useState("not-requested");
  const [locationText, setLocationText] = useState("");

  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    setRecords(getStoredArray("attendance"));
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) =>
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const formatLiveTime = (date) =>
    date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });

  const todayRecord = useMemo(() => {
    return records.find(
      (record) =>
        record &&
        record.date === today &&
        String(record.employeeId) === CURRENT_USER_ID
    );
  }, [records, today]);

  const recentRecords = useMemo(() => {
    return records
      .filter(
        (record) => record && String(record.employeeId) === CURRENT_USER_ID
      )
      .sort((a, b) => Number(b.id || 0) - Number(a.id || 0))
      .slice(0, 5);
  }, [records]);

  const saveRecords = (updatedRecords) => {
    setRecords(updatedRecords);
    localStorage.setItem("attendance", JSON.stringify(updatedRecords));
  };

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("error");
      setLocationText("Location is not supported by this browser.");
      return;
    }

    setLocationStatus("loading");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );

          const data = await response.json();

          if (data && data.display_name) {
            setLocationText(data.display_name);
          } else {
            setLocationText(
              `Lat: ${latitude.toFixed(5)}, Long: ${longitude.toFixed(5)}`
            );
          }

          setLocationStatus("allowed");
        } catch {
          setLocationText(
            `Lat: ${latitude.toFixed(5)}, Long: ${longitude.toFixed(5)}`
          );
          setLocationStatus("allowed");
        }
      },
      () => {
        setLocationStatus("denied");
        setLocationText("Location permission denied.");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleCheckIn = () => {
    const newRecord = {
      id: Date.now(),
      employeeId: CURRENT_USER_ID,
      employeeName: CURRENT_USER_NAME,
      date: today,
      checkIn: formatTime(new Date()),
      checkOut: "",
      status: "Present",
      source: "self",
      location: locationStatus === "allowed" ? locationText : "",
    };

    saveRecords([...records, newRecord]);
  };

  const handleCheckOut = () => {
    if (!todayRecord) return;

    const updatedRecords = records.map((record) =>
      record && record.id === todayRecord.id
        ? {
            ...record,
            checkOut: formatTime(new Date()),
            location: record.location || locationText,
          }
        : record
    );

    saveRecords(updatedRecords);
  };

  return (
    <div className="self-attendance-page">
      <Sidebar />

      <main className="self-attendance-main">
        <h1 className="self-attendance-title">Self Attendance</h1>
        <p className="self-attendance-subtitle">
          Mark your daily check-in and check-out
        </p>

        <section className="self-time-card">
          <p className="self-time-label">CURRENT TIME</p>
          <h2>{formatLiveTime(now)}</h2>

          <p className="self-date">
            {now.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </p>

          <h4>{CURRENT_USER_NAME}</h4>

          {locationStatus === "not-requested" && (
            <button className="self-location-btn" onClick={requestLocation}>
              <HiOutlineMapPin size={20} />
              <span>Allow Location</span>
            </button>
          )}

          {locationStatus === "loading" && (
            <div className="self-location">
              <HiOutlineMapPin size={20} />
              <span>Getting your location...</span>
            </div>
          )}

          {locationStatus === "allowed" && (
            <div className="self-location">
              <HiOutlineMapPin size={20} />
              <span>{locationText}</span>
            </div>
          )}

          {(locationStatus === "denied" || locationStatus === "error") && (
            <div className="self-location-error">
              <HiOutlineMapPin size={20} />
              <span>{locationText}</span>
            </div>
          )}
        </section>

        <section className="self-check-grid">
          <div className="self-check-card">
            <div className="self-check-icon green">
              <HiOutlineClock size={26} />
            </div>
            <h3>{todayRecord?.checkIn || "—"}</h3>
            <p>Check In</p>
          </div>

          <div className="self-check-card">
            <div className="self-check-icon gray">
              <HiOutlineArrowRightOnRectangle size={26} />
            </div>
            <h3>{todayRecord?.checkOut || "—"}</h3>
            <p>Check Out</p>
          </div>
        </section>

        {!todayRecord && (
          <button className="self-checkin-btn" onClick={handleCheckIn}>
            <HiOutlineCheckCircle size={24} />
            <span>Check In</span>
          </button>
        )}

        {todayRecord && !todayRecord.checkOut && (
          <button className="self-checkout-btn" onClick={handleCheckOut}>
            <HiOutlineArrowRightOnRectangle size={24} />
            <span>Check Out</span>
          </button>
        )}

        {todayRecord?.checkOut && (
          <div className="self-completed-box">
            <HiOutlineCheckCircle size={26} />
            <span>Attendance completed for today</span>
          </div>
        )}

        <section className="self-recent-card">
          <h2>Recent Attendance</h2>

          {recentRecords.length > 0 ? (
            recentRecords.map((record) => (
              <div className="self-recent-row" key={record.id}>
                <div>
                  <h3>{record.date}</h3>
                  <p>
                    {record.checkIn || "—"} → {record.checkOut || "—"}
                  </p>

                  {record.location && (
                    <p className="self-recent-location">{record.location}</p>
                  )}
                </div>

                <span className="self-status">{record.status}</span>
              </div>
            ))
          ) : (
            <p className="self-empty">No attendance records yet.</p>
          )}
        </section>
      </main>
    </div>
  );
}

export default SelfAttendance;