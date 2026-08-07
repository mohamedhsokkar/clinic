import axiosInstance from "./axiosInstance";

export const getPatients = async (search = "") => {
  const response = await axiosInstance.get("/patients", {
    params: search ? { search } : {},
  });

  return response.data.data;
};

export const createPatient = async (patientData) => {
  const response = await axiosInstance.post("/patients", patientData);
  return response.data.data;
};

export const updatePatient = async (patientId, patientData) => {
  const response = await axiosInstance.patch(`/patients/${patientId}`, patientData);
  return response.data.data;
};

export const deletePatient = async (patientId) => {
  const response = await axiosInstance.delete(`/patients/${patientId}`);
  return response.data.data;
};

export const getPatientById = async (patientId) => {
  const response = await axiosInstance.get(`/patients/${patientId}`);
  return response.data.data;
};

export const getPatientLastVisit = async (patientId) => {
  const response = await axiosInstance.get(`/patients/${patientId}/last-visit`);
  return response.data.data;
};