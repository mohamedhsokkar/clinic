import axiosInstance from "./axiosInstance";

export const getClinics = async () => {
  const response = await axiosInstance.get("/clinics");
  return response.data.data;
};

export const getClinic = async (clinicId) => {
  const response = await axiosInstance.get(`/clinics/${clinicId}`);
  return response.data.data;
};

export const createClinic = async (clinicData) => {
  const response = await axiosInstance.post("/clinics", clinicData);
  return response.data.data;
};

export const updateClinic = async (clinicId, clinicData) => {
  const response = await axiosInstance.patch(`/clinics/${clinicId}`, clinicData);
  return response.data.data;
};
