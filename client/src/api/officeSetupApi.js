import API from "./api";

export const getOfficeSetup = async () => {
  const response = await API.get("/office-setup");

  return response.data;
};

export const updateOfficeSetup = async (setupData) => {
  const response = await API.put(
    "/office-setup",
    setupData
  );

  return response.data;
};