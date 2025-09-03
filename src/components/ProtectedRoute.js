
import React from "react";
import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { useAuth } from "../store/auth";
import VerticalLayout from "../components/VerticalLayout";

const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { loggedInData, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (!loggedInData) return <Navigate to="/login" replace />;

  // Token check
  const token = localStorage.getItem("data");
  if (!token) return <Navigate to="/login" replace />;

  try {
    const { exp } = jwtDecode(token);
    if (exp < Date.now() / 1000) {
      localStorage.clear();
      
      return <Navigate to="/login" replace />;
    }
  } catch {
    localStorage.clear();
    return <Navigate to="/login" replace />;
  }


  const userRole = loggedInData.role?.trim();
  const normalizedAllowedRoles = allowedRoles.map(role => role.trim());

  // ✅ Fix: roles specified only
  const isLoggedIn = Boolean(loggedInData);
  
  const hasAccess =
    normalizedAllowedRoles.length === 0 || normalizedAllowedRoles.includes(userRole);

   if (!isLoggedIn || !hasAccess) {
    return <Navigate to="/unauthorized" replace />;
  }


  if (!hasAccess) return <Navigate to="/unauthorized" replace />;

  return <VerticalLayout>{children}</VerticalLayout>;
};

export default ProtectedRoute;
