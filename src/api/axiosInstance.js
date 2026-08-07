import axios from "axios";


const axiosInstance = axios.create({
  baseURL: "/api",
});

/*
// this leads to the local host while in development
const axiosInstance = axios.create({
  baseURL: "http://localhost:5005/api",
});
*/

/*
//this leads to the vps address, which is the correct for production
const axiosInstance = axios.create({
  baseURL: "http://91.121.41.232:5005/api",
});
*/

axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || "";
    const isLoginRequest = requestUrl.includes("/auth/login");

    if (status === 401 && !isLoginRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
