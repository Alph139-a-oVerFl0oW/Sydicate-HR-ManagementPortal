import API from "./api";

/* GET ALL SALES */

export const getSales = async () => {

  const response = await API.get("/sales");

  return response.data;
};

/* CREATE SALE */

export const createSale = async (saleData) => {

  const response = await API.post(
    "/sales",
    saleData
  );

  return response.data;
};

/* UPDATE SALE */

export const updateSale = async (
  id,
  saleData
) => {

  const response = await API.put(
    `/sales/${id}`,
    saleData
  );

  return response.data;
};

/* DELETE SALE */

export const deleteSale = async (id) => {

  const response = await API.delete(
    `/sales/${id}`
  );

  return response.data;
};