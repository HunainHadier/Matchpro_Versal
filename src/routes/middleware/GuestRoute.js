import React from "react";
import { Navigate } from "react-router-dom";


const isAuthenticated = () => {
  return localStorage.getItem("data");
};


const GuestRoute = ({ children }) => {
  return isAuthenticated() ? <Navigate to="/dashboard" replace /> : children;
};

export default GuestRoute;
