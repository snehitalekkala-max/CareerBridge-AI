
import axios from "axios";

const api = axios.create({

  baseURL: "http://127.0.0.1:5000/api",

  headers: {
    "Content-Type": "application/json"
  },

  timeout: 10000

});

api.interceptors.request.use(

  (config) => {

    const url = config.url || "";

    let token = null;

    // Admin Authentication

    if (url.startsWith("/admin/")) {

      if (url !== "/admin/login") {
        token = sessionStorage.getItem("adminToken");
      }

    }

    // Employer Authentication

    else if (url.startsWith("/employer/")) {

      if (
        url !== "/employer/login" &&
        url !== "/employer/register"
      ) {
        token = sessionStorage.getItem("employerToken");
      }

    }

    // Job Seeker Authentication

    else if (url.startsWith("/user/")) {

      if (
        url !== "/user/login" &&
        url !== "/user/register"
      ) {
        token = sessionStorage.getItem("userToken");
      }

    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;

  },

  (error) => Promise.reject(error)

);

export default api;
