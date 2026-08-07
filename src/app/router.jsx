import { Navigate, createBrowserRouter } from "react-router-dom";

import LoginPage from "../features/auth/LoginPage";
import DashboardLayout from "../layouts/DashboardLayout";
import DashboardPage from "../features/dashboard/DashboardPage";
import PatientsPage from "../features/patients/PatientsPage";
import VisitsPage from "../features/visits/VisitsPage";
import BookingPage from "../features/booking/BookingPage";
import ExpensesPage from "../features/expenses/ExpensesPage";
import UsersPage from "../features/users/UsersPage";
import ClinicsPage from "../features/clinics/ClinicsPage";
import ClinicSettingsPage from "../features/clinic/ClinicSettingsPage";
import ChangePasswordPage from "../features/auth/ChangePasswordPage";
import ProfilePage from "../features/auth/ProfilePage";
import VisitDetailsPage from "../features/visits/VisitDetailsPage";

import PatientDetailsPage from "../features/patients/PatientDetailsPage";

import NotFoundPage from "../pages/NotFoundPage";
import { useAuth } from "../context/AuthContext";
import { getAuthLandingPath } from "../utils/authRoutes";


const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuth();

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

const PublicRoute = ({ children }) => {
    const { isAuthenticated, user } = useAuth();

    if (isAuthenticated) {
        return <Navigate to={getAuthLandingPath(user)} replace />;
    }

    return children;
};

export const router = createBrowserRouter([
    {
        path: "/login",
        element: (
            <PublicRoute>
                <LoginPage />
            </PublicRoute>
        ),
    },
    {
        path: "/change-password",
        element: (
            <ProtectedRoute>
                <ChangePasswordPage />
            </ProtectedRoute>
        ),
    },
    {
        path: "/",
        element: (
            <ProtectedRoute>
                <DashboardLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Navigate to="/visits" replace />,
            },
            {
                path: "dashboard",
                element: <DashboardPage />,
                handle: { titleKey: "common.dashboard" },
            },
            {
                path: "patients",
                element: <PatientsPage />,
                handle: { titleKey: "common.patients" },
            },
            {
                path: "visits",
                element: <VisitsPage />,
                handle: { titleKey: "common.visits" },
            },
            {
                path: "visits/:visitId",
                element: <VisitDetailsPage />,
                handle: { titleKey: "common.visitDetails" },
            },
            {
                path: "booking",
                element: <BookingPage />,
                handle: { titleKey: "common.booking" },
            },
            {
                path: "expenses",
                element: <ExpensesPage />,
                handle: { titleKey: "common.expenses" },
            },
            {
                path: "profile",
                element: <ProfilePage />,
                handle: { titleKey: "common.profile" },
            },
            {
                path: "users",
                element: <UsersPage />,
                handle: { titleKey: "common.users" },
            },
            {
                path: "clinic",
                element: <ClinicSettingsPage />,
                handle: { titleKey: "common.clinic" },
            },
            {
                path: "clinics",
                element: <ClinicsPage />,
                handle: { titleKey: "common.clinics" },
            },
            {
                path: "patients/:patientId",
                element: <PatientDetailsPage />,
                handle: { titleKey: "common.patientDetails" },
            },
        ],
    },
    {
        path: "*",
        element: <NotFoundPage />,
    },
]);
