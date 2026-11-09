const API_URL =
  `${import.meta.env.VITE_API_URL}/office-notices`;

const getToken = () =>
  localStorage.getItem("token");

/* GET NOTICES */

export const getOfficeNotices =
async () => {

  const response =
    await fetch(API_URL, {
      headers: {
        Authorization:
          `Bearer ${getToken()}`,
      },
    });

  return response.json();
};

/* CREATE NOTICE */

export const createOfficeNotice =
async (noticeData) => {

  const response =
    await fetch(API_URL, {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",

        Authorization:
          `Bearer ${getToken()}`,
      },

      body:
        JSON.stringify(
          noticeData
        ),
    });

  return response.json();
};

/* UPDATE NOTICE */

export const updateOfficeNotice =
async (
  id,
  noticeData
) => {

  const response =
    await fetch(
      `${API_URL}/${id}`,
      {
        method: "PUT",

        headers: {
          "Content-Type":
            "application/json",

          Authorization:
            `Bearer ${getToken()}`,
        },

        body:
          JSON.stringify(
            noticeData
          ),
      }
    );

  return response.json();
};

/* DELETE NOTICE */

export const deleteOfficeNotice =
async (id) => {

  const response =
    await fetch(
      `${API_URL}/${id}`,
      {
        method: "DELETE",

        headers: {
          Authorization:
            `Bearer ${getToken()}`,
        },
      }
    );

  return response.json();
};