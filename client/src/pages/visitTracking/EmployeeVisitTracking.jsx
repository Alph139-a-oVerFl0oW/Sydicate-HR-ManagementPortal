import "./VisitTracking.css";
import Sidebar from "../../components/Sidebar";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import {
  deleteLiveLocation,
  getTrackingRequests,
  updateLiveLocation,
  updateTrackingRequest,
} from "../../api/visitTrackingApi";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
function MapCenterUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 15);
    }
  }, [center, map]);

  return null;
}
function EmployeeVisitTracking() {
  const { currentUser } = useAuth();

  const [requests, setRequests] = useState([]);
  const [activeRequest, setActiveRequest] = useState(null);
  const [sharing, setSharing] = useState(false);
  const watchIdRef = useRef(null);
  const [liveLocation, setLiveLocation] = useState(null);

  const loadRequests = async () => {
    const data = await getTrackingRequests();

    const myRequests = data.filter(
      (item) =>
        String(item.employee_id) === String(currentUser?.employee_id)
    );

    setRequests(myRequests);

    const active = myRequests.find(
      (item) => item.status === "active"
    );

    setActiveRequest(active || null);
  };

  useEffect(() => {
    loadRequests();

    const interval = setInterval(loadRequests, 5000);

    return () => clearInterval(interval);
  }, []);
  useEffect(() => {
  if (
    activeRequest &&
    !sharing &&
    !watchIdRef.current
  ) {
    startSharingLocation(activeRequest);
  }
 }, [activeRequest]);

  const getAddress = async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
      );

      const data = await response.json();

      return data.display_name || "";
    } catch {
      return "";
    }
  };

  const startSharingLocation = async (request) => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported.");
      return;
    }

    await updateTrackingRequest(request.id, {
      status: "active",
      accepted_at: new Date(),
    });

    setSharing(true);
    setActiveRequest(request);

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        const address = await getAddress(latitude, longitude);
        setLiveLocation({
        latitude,
        longitude,
        address,
        });
        await updateLiveLocation({
          request_id: request.id,
          employee_id: currentUser.employee_id,
          latitude,
          longitude,
          address,
        });
      },
      () => {
        alert("Location permission denied.");
        setSharing(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000,
      }
    );
  };

  const stopSharingLocation = async () => {
    if (!activeRequest) return;

    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    await deleteLiveLocation(activeRequest.id);

    await updateTrackingRequest(activeRequest.id, {
      status: "stopped",
      stopped_at: new Date(),
    });

    setSharing(false);
    setActiveRequest(null);
    setLiveLocation(null);
    loadRequests();
  };

  const pendingRequests = requests.filter(
    (item) => item.status === "pending"
  );

  return (
    <div className="visit-page">
      <Sidebar />

      <main className="visit-main">
        <div className="visit-header">
          <div>
            <h1>Visit Tracking</h1>
            <p>Accept location sharing requests during client visits.</p>
          </div>
        </div>

        {activeRequest || sharing ? (
          <div className="visit-request-card">
            <div>
              <h2>Live Location Sharing Active</h2>
              <p>
                Your current location is being shared with admin.
              </p>
            </div>

            <button
              className="visit-refresh-btn"
              onClick={stopSharingLocation}
            >
              Stop Sharing
            </button>
          </div>
        ) : (
          <div className="visit-request-card">
            <div>
              <h2>No Active Sharing</h2>
              <p>
                You are not sharing your live location right now.
              </p>
            </div>
          </div>
        )}
        {liveLocation && (
          <div className="visit-map-card">
            <div className="visit-card-title">
              <h2>My Live Location</h2>
            </div>

            <div className="visit-map-box">
              <MapContainer
                center={[
                  Number(liveLocation.latitude),
                  Number(liveLocation.longitude),
                ]}
                zoom={15}
                scrollWheelZoom
                className="visit-map"
              >
                <MapCenterUpdater
                  center={[
                    Number(liveLocation.latitude),
                    Number(liveLocation.longitude),
                  ]}
                />

                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <Marker
                  position={[
                    Number(liveLocation.latitude),
                    Number(liveLocation.longitude),
                  ]}
                >
                  <Popup>
                    <strong>Your Location</strong>
                    <br />
                    {liveLocation.address || "Address unavailable"}
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
          </div>
        )}
        <div className="visit-side-card">
          <h2>Pending Requests</h2>

          {pendingRequests.length > 0 ? (
            pendingRequests.map((request) => (
              <div className="visit-pending-row" key={request.id}>
                <div>
                  <h3>Location Request</h3>
                  <p>
                    Admin requested your live location for client visit tracking.
                  </p>
                </div>

                <button
                  className="visit-accept-btn"
                  onClick={() => startSharingLocation(request)}
                >
                  Accept
                </button>
              </div>
            ))
          ) : (
            <p className="visit-empty">No pending requests.</p>
          )}
        </div>
      </main>
    </div>
  );
}

export default EmployeeVisitTracking;