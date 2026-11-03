import "./SelfAttendance.css";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "../../context/AuthContext";
import { getOfficeSetup } from "../../api/officeSetupApi";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  HiOutlineClock,
  HiOutlineArrowRightOnRectangle,
  HiOutlineCheckCircle,
  HiOutlineMapPin,
} from "react-icons/hi2";



import {
  getAttendance,
  createAttendance,
  updateAttendance,
} from "../../api/attendanceApi";
import { createNotification } from "../../api/notificationApi";
function SelfAttendance() {
  const { currentUser } = useAuth();
  const [now, setNow] = useState(new Date());
  const [records, setRecords] = useState([]);
  const [locationStatus, setLocationStatus] = useState("not-requested");
  const [locationText, setLocationText] = useState("");
  const [locationCoords, setLocationCoords] = useState(null);
  const [officeSetup, setOfficeSetup] = useState(null);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraMode, setCameraMode] = useState("");
  const [cameraStream, setCameraStream] = useState(null);
  const [capturedPhoto, setCapturedPhoto] = useState("");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const appTimezone =
  officeSetup?.app_timezone || "Asia/Dhaka";

  const getAppDate = () => {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: appTimezone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  };

const today = getAppDate();

  const CURRENT_USER_ID =
    currentUser?.id;

  const CURRENT_USER_NAME =
    currentUser?.name || currentUser?.full_name;
  
  const fetchOfficeSetup = async () => {
      try {
        const data = await getOfficeSetup();
        setOfficeSetup(data);
      } catch (error) {
        console.log(error);
      }
  }; 
  const fetchAttendance = async () => {

    try {

      const data = await getAttendance();

      setRecords(data);

    } catch (error) {

      console.log(error);
    }
  };

  useEffect(() => {

    const timer = setInterval(
      () => setNow(new Date()),
      1000
    );
    fetchOfficeSetup();
    fetchAttendance();

    return () => clearInterval(timer);

  }, []);

  const formatTime = (date) =>
    date.toLocaleTimeString("en-US", {
      timeZone: appTimezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

  const formatLiveTime = (date) =>
    date.toLocaleTimeString("en-US", {
      timeZone: appTimezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  const normalizeAttendance = (record) => {

    return {

      id: record.id,

      employeeId:
        record.employee_id,

      employeeName:
        record.employee_name,

      date:
        record.attendance_date,

      checkIn:
        record.check_in,

      checkOut:
        record.check_out,

      status:
        record.status,

      source:
        record.source,

      checkInAddress: 
         record.check_in_address || "",
      checkOutAddress: 
         record.check_out_address || "",
      checkInPhoto: 
         record.check_in_photo || "",
      checkOutPhoto: 
         record.check_out_photo || "",
    };
  };
  const todayRecord = useMemo(() => {

    return records
      .map(normalizeAttendance)
      .find(
        (record) =>
          record.date === today &&
          String(record.employeeId) === CURRENT_USER_ID
      );

  }, [records, today]);

  const recentRecords = useMemo(() => {

    return records
      .map(normalizeAttendance)
      .filter(
        (record) =>
          String(record.employeeId) === CURRENT_USER_ID
      )
      .sort(
        (a, b) =>
          Number(b.id || 0) -
          Number(a.id || 0)
      )
      .slice(0, 5);

  }, [records]);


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
        setLocationCoords({
            latitude,
            longitude,
        });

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

  const getAttendanceStatusByLocation = () => {
  const officeLocation =
    officeSetup?.office_location?.toLowerCase() || "";

  const currentLocation =
    locationText?.toLowerCase() || "";

  if (!officeLocation || !currentLocation) {
    return "Present";
  }

  const officeWords = officeLocation
    .split(/[,\s-]+/)
    .filter((word) => word.length > 3);

  const matchedWords = officeWords.filter((word) =>
    currentLocation.includes(word)
  );

  return matchedWords.length >= 2 ? "Present" : "Remote";
  };
  const openCamera = async (mode) => {
    if (
      locationStatus !== "allowed" ||
      !locationText ||
      !locationCoords
    ) {
      alert("Please allow location first");
      return;
    }

    try {
      setCameraMode(mode);
      setCapturedPhoto("");
      setShowCameraModal(true);

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: true,
        });

      setCameraStream(stream);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 100);
    } catch (error) {
      console.log(error);
      alert("Camera permission is required");
    }
  };

  const closeCamera = () => {
    if (cameraStream) {
      cameraStream
        .getTracks()
        .forEach((track) => track.stop());
    }

    setCameraStream(null);
    setShowCameraModal(false);
    setCapturedPhoto("");
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);

    const photo = canvas.toDataURL("image/jpeg", 0.7);

    setCapturedPhoto(photo);

    if (cameraStream) {
      cameraStream
        .getTracks()
        .forEach((track) => track.stop());
    }

    setCameraStream(null);
  };

  const useCapturedPhoto = async () => {
  if (!capturedPhoto) {
    alert("Please capture a photo first");
    return;
  }

  if (cameraMode === "check-in") {
    await handleCheckIn(capturedPhoto);
  }

  if (cameraMode === "check-out") {
    await handleCheckOut(capturedPhoto);
  }

  closeCamera();
  };

  const handleCheckIn = async (photo) => {
    if (
      locationStatus !== "allowed" ||
      !locationText ||
      !locationCoords
    ) {
      alert("Please allow location before check in");
      return;
    }

    try {
      const payload = {
          employee_id: CURRENT_USER_ID,
          employee_name: CURRENT_USER_NAME,
          attendance_date: today,
          check_in: formatTime(new Date()),
          check_out: "",
          status: getAttendanceStatusByLocation(),
          source: "self",

          check_in_address: locationText,
          check_in_latitude: locationCoords.latitude,
          check_in_longitude: locationCoords.longitude,

          check_in_photo: photo,
      };
      await createAttendance(payload);
      await createNotification({
        title: "Employee Checked In",
        message: `${CURRENT_USER_NAME || "Employee"} checked in as ${payload.status}`,
        type: "attendance",
        recipient_role: "admin",
        actor_user_id: currentUser?.id || null,
      });
      fetchAttendance();
    } catch (error) {
      console.log(error);
      alert("Failed to check in");
    }
  };
  
  const handleCheckOut = async (photo) => {
    if (!todayRecord) return;

    if (
      locationStatus !== "allowed" ||
      !locationText ||
      !locationCoords
    ) {
      alert("Please allow location before check out");
      return;
    }

    try {
        await updateAttendance(todayRecord.id, {
          check_out: formatTime(new Date()),

          check_out_address: locationText,
          check_out_latitude: locationCoords.latitude,
          check_out_longitude: locationCoords.longitude,

          check_out_photo: photo,
        });

        await createNotification({
          title: "Employee Checked Out",
          message: `${CURRENT_USER_NAME || "Employee"} checked out`,
          type: "attendance",
          recipient_role: "admin",
          actor_user_id: currentUser?.id || null,
        });

        fetchAttendance();
    } catch (error) {
      console.log(error);
      alert("Failed to check out");
    }
  };

  return (
    <div className="self-attendance-page">
      <Sidebar />
      {showCameraModal && (
        <div className="self-camera-overlay">
          <div className="self-camera-modal">
            <div className="self-camera-header">
              <h3>
                {cameraMode === "check-in"
                  ? "Check-In Photo"
                  : "Check-Out Photo"}
              </h3>

              <button onClick={closeCamera}>×</button>
            </div>

            {!capturedPhoto ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="self-camera-video"
              />
            ) : (
              <img
                src={capturedPhoto}
                alt="Captured"
                className="self-camera-video"
              />
            )}

            <canvas ref={canvasRef} hidden />

            {!capturedPhoto ? (
              <button
                className="self-camera-capture-btn"
                onClick={capturePhoto}
              >
                Capture
              </button>
            ) : (
              <div className="self-camera-actions">
                <button onClick={() => openCamera(cameraMode)}>
                  Retake
                </button>

                <button onClick={useCapturedPhoto}>
                  Use Photo
                </button>
              </div>
            )}
          </div>
        </div>
      )}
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
              timeZone: appTimezone,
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
            {todayRecord?.checkInAddress && (
              <span className="self-check-address">
                {todayRecord.checkInAddress}
              </span>
            )}

            {todayRecord?.checkInPhoto && (
              <img
                src={todayRecord.checkInPhoto}
                alt="Check In"
                className="self-check-photo"
              />
            )}
          </div>

          <div className="self-check-card">
            <div className="self-check-icon gray">
              <HiOutlineArrowRightOnRectangle size={26} />
            </div>
            <h3>{todayRecord?.checkOut || "—"}</h3>
            <p>Check Out</p>
            {todayRecord?.checkOutAddress && (
                <span className="self-check-address">
                  {todayRecord.checkOutAddress}
                </span>
              )}

              {todayRecord?.checkOutPhoto && (
                <img
                  src={todayRecord.checkOutPhoto}
                  alt="Check Out"
                  className="self-check-photo"
                />
             )}
          </div>
        </section>

        {!todayRecord && (
          <button className="self-checkin-btn" onClick={() => openCamera("check-in")}>
            <HiOutlineCheckCircle size={24} />
            <span>Check In</span>
          </button>
        )}

        {todayRecord && !todayRecord.checkOut && (
          <button className="self-checkout-btn" onClick={() => openCamera("check-out")}>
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