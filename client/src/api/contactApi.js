import API from "./api";

/* GET ALL CONTACTS */

export const getContacts = async () => {

  const response = await API.get(
    "/contacts"
  );

  return response.data;
};

/* CREATE CONTACT */

export const createContact = async (
  contactData
) => {

  const response = await API.post(
    "/contacts",
    contactData
  );

  return response.data;
};

/* UPDATE CONTACT */

export const updateContact = async (
  id,
  contactData
) => {

  const response = await API.put(
    `/contacts/${id}`,
    contactData
  );

  return response.data;
};

/* DELETE CONTACT */

export const deleteContact = async (
  id
) => {

  const response = await API.delete(
    `/contacts/${id}`
  );

  return response.data;
};