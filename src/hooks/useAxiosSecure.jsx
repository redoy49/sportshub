import axios from "axios";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import useAuth from "./useAuth";

const axiosSecure = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://sportshub-nine.vercel.app",
});

const useAxiosSecure = () => {
  const { user, isAuthLoading, logoutUser } = useAuth();
  const navigate = useNavigate();

  const userRef = useRef(user);
  const logoutRef = useRef(logoutUser);
  const navigateRef = useRef(navigate);

  userRef.current = user;
  logoutRef.current = logoutUser;
  navigateRef.current = navigate;

  useEffect(() => {
    if (isAuthLoading) return;

    const requestInterceptor = axiosSecure.interceptors.request.use(
      async (config) => {
        const currentUser = userRef.current;
        if (!currentUser) return config;

        try {
          // Use cached token; Firebase auto-refreshes when expired
          const token = await currentUser.getIdToken();
          config.headers.Authorization = `Bearer ${token}`;
        } catch (err) {
          console.error("Error getting auth token", err);
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axiosSecure.interceptors.response.use(
      (res) => res,
      (error) => {
        const status = error?.response?.status;

        if (status === 401 || status === 403) {
          logoutRef.current?.();
          navigateRef.current?.("/login");
        }

        return Promise.reject(error);
      }
    );

    return () => {
      axiosSecure.interceptors.request.eject(requestInterceptor);
      axiosSecure.interceptors.response.eject(responseInterceptor);
    };
  }, [isAuthLoading]);

  return axiosSecure;
};

export default useAxiosSecure;
