import { Routes, Route, Navigate } from "react-router-dom";
import { useState } from "react";
import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import RegisterPage from "./pages/RegisterPage";

const theme = createTheme({
    palette: {
        mode: "dark",
        primary: {
            main: "#fafafa",
            contrastText: "#09090b",
        },
        background: {
            default: "#09090b",
            paper: "#111113",
        },
        text: {
            primary: "#fafafa",
            secondary: "#a1a1aa",
        },
        divider: "#27272a",
    },
    shape: {
        borderRadius: 10,
    },
    typography: {
        fontFamily:
            '"Inter", system-ui, -apple-system, "Segoe UI", sans-serif',
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: "#09090b",
                    color: "#fafafa",
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: "none",
                    fontWeight: 500,
                    borderRadius: 8,
                    boxShadow: "none",
                },
                contained: {
                    boxShadow: "none",
                    "&:hover": {
                        boxShadow: "none",
                        backgroundColor: "#e4e4e7",
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    backgroundColor: "#111113",
                    backgroundImage: "none",
                    border: "1px solid #27272a",
                    borderRadius: 12,
                    boxShadow: "none",
                },
            },
        },
        MuiPaper: {
            styleOverrides: {
                root: {
                    backgroundImage: "none",
                },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    "& fieldset": {
                        borderColor: "#27272a",
                    },
                    "&:hover fieldset": {
                        borderColor: "#3f3f46",
                    },
                    "&.Mui-focused fieldset": {
                        borderColor: "#fafafa",
                        borderWidth: 1,
                    },
                },
            },
        },
    },
});

function App() {

    // Sync state with localStorage once on app load (lazy initializer avoids an effect)
    const [isLoggedIn, setIsLoggedIn] = useState(
        () => !!localStorage.getItem("token")
    );

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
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
        </ThemeProvider>
    );
}

export default App;
