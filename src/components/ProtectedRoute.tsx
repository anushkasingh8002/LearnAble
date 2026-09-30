import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { STORAGE_KEYS } from "../utils/storage";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRole: "student" | "teacher";
}

export default function ProtectedRoute({ children, allowedRole }: ProtectedRouteProps) {
    const isLoggedIn = localStorage.getItem(STORAGE_KEYS.LOGGED_IN);
    const role = localStorage.getItem(STORAGE_KEYS.ROLE);

    if (isLoggedIn !== "true" || role !== allowedRole) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}
