// src/routes/RequireAdmin.tsx
// Route guard that allows only ADMIN users to access a page

import { Navigate, useLocation } from "react-router-dom";
import type { ReactElement } from "react";
import { useAuth } from "../context/AuthContext";

type Props = {
  children: ReactElement;
};

export const RequireAdmin = ({ children }: Props) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // If not logged in, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If logged in but not admin, redirect to home
  const role = String(user?.role || "").toUpperCase();
  if (role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  // Allowed: render protected content
  return children;
};
