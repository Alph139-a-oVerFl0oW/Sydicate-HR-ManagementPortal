import "./VisitTracking.css";
import Sidebar from "../../components/Sidebar";
import { getOfficeSetup } from "../../api/officeSetupApi";
import { getUsers } from "../../api/userApi";
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import {
  HiOutlineMapPin,
  HiOutlinePlus,
  HiOutlineArrowPath,
} from "react-icons/hi2";

import { getEmployees } from "../../api/employeeApi";
import { useAuth } from "../../context/AuthContext";

import {
  createTrackingRequest,
  getLiveLocations,
  getTrackingRequests,
  updateTrackingRequest,
} from "../../api/visitTrackingApi";
const getCoordsFromAddress = async (address) => {
    if (!address) return null;

    try {
        const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            address
        )}`
        );

        const data = await response.json();

        if (!data?.length) return null;

        return [
        Number(data[0].lat),
        Number(data[0].lon),
        ];
    } catch (error) {
        console.error(error);
        return null;
    }
};
function MapCenterUpdater({ center }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.setView(center, 13);
    }
  }, [center, map]);

  return null;
}
function AdminVisitTracking() {
  const { currentUser } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [requests, setRequests] = useState([]);
  const [locations, setLocations] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [loading, setLoading] = useState(true);
  const [officeSetup, setOfficeSetup] = useState(null);
  const [officeCoords, setOfficeCoords] = useState(null);
  const [selectedMapCenter, setSelectedMapCenter] = useState(null);


  const loadTrackingData = async () => {
    try {
        const [employeeData, requestData, locationData, setupData] =
        await Promise.all([
            getUsers(),
            getTrackingRequests(),
            getLiveLocations(),
            getOfficeSetup(),
        ]);

        setOfficeSetup(setupData);

        if (setupData?.office_location) {
        const coords = await getCoordsFromAddress(setupData.office_location);
        setOfficeCoords(coords);
        }

      setEmployees(
        employeeData.filter(
            (user) => user.role === "employee" && user.employee_id
        )
      );
      setRequests(requestData);
      setLocations(locationData);
    } catch (error) {
      console.log(error);
      alert("Failed to load visit tracking data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrackingData();

    const interval = setInterval(() => {
      loadTrackingData();
    }, 7000);

    return () => clearInterval(interval);
  }, []);

  const activeRequests = useMemo(() => {
    return requests.filter(
      (request) => request.status === "active"
    );
  }, [requests]);

  const pendingRequests = useMemo(() => {
    return requests.filter(
      (request) => request.status === "pending"
    );
  }, [requests]);

  const activeMapLocations = useMemo(() => {
    return locations
      .map((location) => {
        const request = activeRequests.find(
          (item) => Number(item.id) === Number(location.request_id)
        );

        if (!request) return null;

        return {
          ...location,
          employee_name: request.employee_name,
          status: request.status,
        };
      })
      .filter(Boolean);
  }, [locations, activeRequests]);

    const mapCenter =
    selectedMapCenter ||
    (activeMapLocations.length > 0
        ? [
            Number(activeMapLocations[0].latitude),
            Number(activeMapLocations[0].longitude),
        ]
        : officeCoords || [23.8103, 90.4125]);

  const handleCreateRequest = async () => {
    if (!selectedEmployeeId) {
      alert("Please select an employee");
      return;
    }

    const employee = employees.find(
    (item) => String(item.employee_id) === String(selectedEmployeeId)
    );

    if (!employee) {
      alert("Employee not found");
      return;
    }

    try {
      await createTrackingRequest({
        employee_id: employee.employee_id,
        employee_name: employee.name,
        requested_by: currentUser?.id || null,
        status: "pending",
      });

      setSelectedEmployeeId("");
      loadTrackingData();
      alert("Tracking request sent");
    } catch (error) {
      console.log(error);
      alert("Failed to send tracking request");
    }
  };

  const handleStopTracking = async (requestId) => {
    try {
      await updateTrackingRequest(requestId, {
        status: "stopped",
        stopped_at: new Date(),
      });

      loadTrackingData();
    } catch (error) {
      console.log(error);
      alert("Failed to stop tracking");
    }
  };

  return (
    <div className="visit-page">
      <Sidebar />

      <main className="visit-main">
        <div className="visit-header">
          <div>
            <h1>Visit Tracking</h1>
            <p>
              Request and monitor employee live locations during client visits.
            </p>
          </div>

          <button
            className="visit-refresh-btn"
            onClick={loadTrackingData}
          >
            <HiOutlineArrowPath size={20} />
            Refresh
          </button>
        </div>

        <div className="visit-request-card">
          <div>
            <h2>Request Employee Location</h2>
            <p>
              Employee must accept the request before live location sharing starts.
            </p>
          </div>

          <div className="visit-request-actions">
            <select
              value={selectedEmployeeId}
              onChange={(e) =>
                setSelectedEmployeeId(e.target.value)
              }
            >
              <option value="">Select Employee</option>

              {employees.map((employee) => (
                <option key={employee.id} value={employee.employee_id}>
                  {employee.name}
                </option>
              ))}
            </select>

            <button onClick={handleCreateRequest}>
              <HiOutlinePlus size={20} />
              Send Request
            </button>
          </div>
        </div>

        <div className="visit-grid">
          <div className="visit-map-card">
            <div className="visit-card-title">
              <HiOutlineMapPin />
              <h2>Live Map</h2>
            </div>

            <div className="visit-map-box">
              <MapContainer
                center={mapCenter}
                zoom={13}
                scrollWheelZoom
                className="visit-map"
              >
                <MapCenterUpdater center={mapCenter} />
                <TileLayer
                  attribution='&copy; OpenStreetMap contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {activeMapLocations.map((location, index) => (
                  <Marker
                    key={location.id}
                    position={[
                    Number(location.latitude) + index * 0.00008,
                    Number(location.longitude) + index * 0.00008,
                    ]}
                  >
                    <Popup>
                      <strong>{location.employee_name}</strong>
                      <br />
                      {location.address || "Address unavailable"}
                      <br />
                      Updated:{" "}
                      {new Date(location.updated_at).toLocaleString()}
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="visit-side-card">
            <h2>Active Tracking</h2>

            {activeRequests.length > 0 ? (
              activeRequests.map((request) => {
                const liveLocation = locations.find(
                  (item) =>
                    Number(item.request_id) === Number(request.id)
                );

                return (
                    <div
                        className="visit-tracking-row"
                        key={request.id}
                        onClick={() => {
                        if (liveLocation) {
                            setSelectedMapCenter([
                            Number(liveLocation.latitude),
                            Number(liveLocation.longitude),
                            ]);
                        }
                        }}
                    >
                    <div>
                      <h3>{request.employee_name}</h3>

                      <p>
                        {liveLocation?.address ||
                          "Waiting for location update..."}
                      </p>
                    </div>

                    <button
                    onClick={(e) => {
                        e.stopPropagation();
                        handleStopTracking(request.id);
                    }}
                    >
                    Stop
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="visit-empty">No active tracking.</p>
            )}

            <h2 className="visit-section-gap">Pending Requests</h2>

            {pendingRequests.length > 0 ? (
              pendingRequests.map((request) => (
                <div className="visit-pending-row" key={request.id}>
                  <div>
                    <h3>{request.employee_name}</h3>
                    <p>Waiting for employee approval</p>
                  </div>

                  <div className="visit-pending-actions">
                <span>Pending</span>

                <button
                    onClick={() => handleStopTracking(request.id)}
                >
                    Cancel
                </button>
                </div>
                </div>
              ))
            ) : (
              <p className="visit-empty">No pending requests.</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default AdminVisitTracking;