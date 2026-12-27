import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://sportshub-nine.vercel.app";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
});

const useAxios = () => {
  return axiosInstance;
};

export default useAxios;
