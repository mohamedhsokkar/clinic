import axiosInstance from "./axiosInstance";

export const getExpenses = async (params = {}) => {
  const response = await axiosInstance.get("/expenses", { params });
  return response.data.data;
};

export const createExpense = async (expenseData) => {
  const response = await axiosInstance.post("/expenses", expenseData);
  return response.data.data;
};

export const updateExpense = async (expenseId, expenseData) => {
  const response = await axiosInstance.patch(`/expenses/${expenseId}`, expenseData);
  return response.data.data;
};

export const cancelExpense = async (expenseId, cancelReason) => {
  const response = await axiosInstance.patch(`/expenses/${expenseId}/cancel`, {
    cancelReason,
  });

  return response.data.data;
};