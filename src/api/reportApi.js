import axiosInstance from "./axiosInstance";

export const getDashboardReport = async (params = {}) => {
  const response = await axiosInstance.get("/reports/dashboard", {
    params,
  });

  return response.data.data;
};

export const getMonthlyRevenueByVisitType = async (params = {}) => {
  const response = await axiosInstance.get(
    "/reports/monthly-revenue-by-visit-type",
    { params }
  );

  return response.data.data;
};