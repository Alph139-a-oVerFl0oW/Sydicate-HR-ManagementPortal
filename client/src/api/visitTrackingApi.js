import API from "./api";

export const getTrackingRequests = async () => {
  const response = await API.get("/visit-tracking/requests");
  return response.data;
};

export const createTrackingRequest = async (data) => {
  const response = await API.post("/visit-tracking/requests", data);
  return response.data;
};

export const updateTrackingRequest = async (id, data) => {
  const response = await API.put(`/visit-tracking/requests/${id}`, data);
  return response.data;
};

export const getLiveLocations = async () => {
  const response = await API.get("/visit-tracking/locations");
  return response.data;
};

export const updateLiveLocation = async (data) => {
  const response = await API.post("/visit-tracking/locations", data);
  return response.data;
};

export const deleteLiveLocation = async (requestId) => {
  const response = await API.delete(`/visit-tracking/locations/${requestId}`);
  return response.data;
};