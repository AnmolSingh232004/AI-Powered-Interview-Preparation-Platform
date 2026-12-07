import { Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RegisterPage from "./pages/RegisterPage";


function App() {

    // Sync state with localStorage once on app load (lazy initializer avoids an effect)
    const [isLoggedIn, setIsLoggedIn] = useState(
        () => !!localStorage.getItem("token")
    );

    return (
        <Routes>

            <Route path="/login"
                element={
                    isLoggedIn
                        ? <Navigate to="/dashboard" />
                        : <LoginPage setIsLoggedIn={setIsLoggedIn} />
                }
            />

            <Route
                path="/dashboard"
                element={
                    isLoggedIn
                        ? <DashboardPage setIsLoggedIn={setIsLoggedIn} />
                        : <Navigate to="/login" />
                }
            />

            <Route
                path="/register"
                element={<RegisterPage />}
            />


            <Route path="*" element={<Navigate to="/login" />} />

        </Routes>
    );
}

export default App;
