
import axios from "axios";

const api = axios.create({
  //baseURL: "http://localhost:5000/api",
  baseURL: import.meta.env.VITE_API_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
