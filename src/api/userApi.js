import axiosInstance from "./axiosInstance";

export const getUsers = async () => {
  const response = await axiosInstance.get("/users");
  return response.data.data;
};

export const createUser = async (userData) => {
  const response = await axiosInstance.post("/users", userData);
  return response.data.data;
};

export const deactivateUser = async (userId) => {
  const response = await axiosInstance.patch(`/users/${userId}/deactivate`);
  return response.data.data;
};