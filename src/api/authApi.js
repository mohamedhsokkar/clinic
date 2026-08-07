import axiosInstance from "./axiosInstance";

export const changePassword = async (passwordData) => {
  const response = await axiosInstance.post("/auth/change-password", passwordData);
  return response.data;
};

export const updateCurrentUser = async (profileData) => {
  const response = await axiosInstance.patch("/auth/me", profileData);
  return response.data.data;
};

export const resetUserPassword = async (userId) => {
  const response = await axiosInstance.post(`/auth/reset-password/${userId}`);
  return response.data.data;
};
