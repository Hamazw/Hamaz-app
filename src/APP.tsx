import { useState } from "react";
import {
    BrowserRouter,
    Navigate,
    Route,
    Routes,
    useNavigate,
} from "react-router-dom";

// Imports matched to your actual VS Code folder structure:
import LoginForm from "./components/LoginForm";

function DashboardLayout() {
    return <main>Dashboard</main>;
}

function AppRoutes() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = useState(
        () => localStorage.getItem("isLoggedIn") === "true",
    );

    const handleLogin = () => {
        localStorage.setItem("isLoggedIn", "true");
        setIsLoggedIn(true);
        navigate("/dashboard", { replace: true });
    };

    return (
        <Routes>
            <Route
                path="/login"
                element={
                    isLoggedIn ? (
                        <Navigate to="/dashboard" replace />
                    ) : (
                        <LoginForm onLogin={handleLogin} />
                    )
                }
            />
            <Route
                path="/dashboard/*"
                element={
                    isLoggedIn ? (
                        <DashboardLayout />
                    ) : (
                        <Navigate to="/login" replace />
                    )
                }
            />
            <Route
                path="*"
                element={<Navigate to={isLoggedIn ? "/dashboard" : "/login"} replace />}
            />
        </Routes>
    );
}

export default function App() {
    return (
        <BrowserRouter>
            <AppRoutes />
        </BrowserRouter>
    );
}