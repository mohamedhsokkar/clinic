import axiosInstance from "./axiosInstance";

export const getVisits = async (params = {}) => {
  const response = await axiosInstance.get("/visits", { params });
  return response.data.data;
};

export const getVisitById = async (visitId) => {
  const response = await axiosInstance.get(`/visits/${visitId}`);
  return response.data.data;
};

export const createVisit = async (visitData) => {
  const response = await axiosInstance.post("/visits", visitData);
  return response.data.data;
};

export const updateVisitSchedule = async (visitId, scheduleData) => {
  const response = await axiosInstance.patch(`/visits/${visitId}/schedule`, scheduleData);
  return response.data.data;
};

export const updateVisitPayment = async (visitId, paymentData) => {
  const response = await axiosInstance.patch(`/visits/${visitId}/payment`, paymentData);
  return response.data.data;
};

export const updateVisitMedical = async (visitId, medicalData) => {
  const response = await axiosInstance.patch(`/visits/${visitId}/medical`, medicalData);
  return response.data.data;
};

export const cancelVisit = async (visitId, cancelReason) => {
  const response = await axiosInstance.patch(`/visits/${visitId}/cancel`, {
    cancelReason,
  });

  return response.data.data;
};
