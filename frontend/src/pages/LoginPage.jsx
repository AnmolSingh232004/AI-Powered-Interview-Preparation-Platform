import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import AuthLayout from "../components/AuthLayout";
import { apiRequest } from "../api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_EMAIL = "demo@interviewai.dev";
const DEMO_PASSWORD = "demo123";

function LoginPage({ setIsLoggedIn }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();
    const location = useLocation();
    const registered = Boolean(location.state?.registered);

    const emailValid = EMAIL_REGEX.test(email);

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate("/dashboard", { replace: true });
        }
    }, [navigate]);

    const storeSession = (token) => {
        localStorage.setItem("token", token);
        setIsLoggedIn(true);
        navigate("/dashboard");
    };

    const login = async () => {
        setError("");

        if (!emailValid) {
            setError("Enter a valid email address.");
            return;
        }
        if (!password) {
            setError("Enter your password.");
            return;
        }

        setSubmitting(true);

        try {
            const data = await apiRequest("/api/auth/login", {
                method: "POST",
                body: { email, password },
            });
            if (!data.token) {
                throw new Error("Invalid email or password");
            }
            storeSession(data.token);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const fillDemo = () => {
        setEmail(DEMO_EMAIL);
        setPassword(DEMO_PASSWORD);
        setError("");
    };

    const loginDemo = async () => {
        setError("");
        setEmail(DEMO_EMAIL);
        setPassword(DEMO_PASSWORD);
        setSubmitting(true);

        const credentials = {
            email: DEMO_EMAIL,
            password: DEMO_PASSWORD,
        };

        try {
            let data;
            try {
                data = await apiRequest("/api/auth/login", {
                    method: "POST",
                    body: credentials,
                });
            } catch (err) {
                if (err.status !== 401) throw err;
                try {
                    await apiRequest("/api/auth/register", {
                        method: "POST",
                        body: credentials,
                    });
                } catch {
                    // Demo user may already exist; retry login regardless.
                }
                data = await apiRequest("/api/auth/login", {
                    method: "POST",
                    body: credentials,
                });
            }

            if (!data.token) {
                throw new Error("Demo login failed. Please try again.");
            }
            storeSession(data.token);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout subtitle="Sign in to continue.">
            {registered && !error && (
                <Box
                    sx={{
                        mb: 2,
                        p: 1.25,
                        borderRadius: 1.5,
                        border: "1px solid rgba(52,211,153,0.25)",
                        bgcolor: "rgba(52,211,153,0.08)",
                        color: "#34d399",
                        fontSize: 13,
                    }}
                >
                    Account created. Sign in below.
                </Box>
            )}

            <Stack spacing={2}>
                <TextField
                    fullWidth
                    autoFocus
                    label="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={submitting}
                    error={email.length > 0 && !emailValid}
                    helperText={
                        email.length > 0 && !emailValid
                            ? "Enter a valid email address."
                            : ""
                    }
                />

                <TextField
                    fullWidth
                    type={showPassword ? "text" : "password"}
                    label="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    slotProps={{
                        input: {
                            endAdornment: (
                                <InputAdornment position="end">
                                    <Button
                                        size="small"
                                        onClick={() =>
                                            setShowPassword((prev) => !prev)
                                        }
                                        sx={{
                                            minWidth: 0,
                                            p: 0.5,
                                            fontSize: 12,
                                            color: "#a1a1aa",
                                            "&:hover": {
                                                color: "#fafafa",
                                                bgcolor: "transparent",
                                            },
                                        }}
                                    >
                                        {showPassword ? "Hide" : "Show"}
                                    </Button>
                                </InputAdornment>
                            ),
                        },
                    }}
                />
            </Stack>

            {error && (
                <Box
                    sx={{
                        mt: 2,
                        p: 1.5,
                        borderRadius: 1.5,
                        border: "1px solid rgba(248,113,113,0.25)",
                        bgcolor: "rgba(248,113,113,0.08)",
                        color: "#f87171",
                        fontSize: 13,
                    }}
                >
                    {error}
                </Box>
            )}

            <Button
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3 }}
                onClick={login}
                disabled={submitting}
            >
                {submitting ? "Signing in..." : "Sign in"}
            </Button>

            <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ my: 2.5 }}
            >
                <Box sx={{ flex: 1, height: "1px", bgcolor: "#27272a" }} />
                <Typography
                    sx={{
                        fontSize: 11,
                        color: "#71717a",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                    }}
                >
                    or
                </Typography>
                <Box sx={{ flex: 1, height: "1px", bgcolor: "#27272a" }} />
            </Stack>

            <Box
                sx={{
                    p: 2,
                    borderRadius: 2,
                    border: "1px solid #27272a",
                    bgcolor: "#0e0e10",
                }}
            >
                <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={2}
                >
                    <Box>
                        <Typography
                            sx={{ fontSize: 12, color: "#a1a1aa", mb: 0.5 }}
                        >
                            Demo account
                        </Typography>
                        <Typography
                            sx={{
                                fontSize: 13,
                                color: "#fafafa",
                                fontFamily: "monospace",
                            }}
                        >
                            demo@interviewai.dev / demo123
                        </Typography>
                    </Box>
                    <Button
                        size="small"
                        onClick={fillDemo}
                        disabled={submitting}
                        sx={{
                            minWidth: 0,
                            fontSize: 12,
                            color: "#a1a1aa",
                            "&:hover": {
                                color: "#fafafa",
                                bgcolor: "transparent",
                            },
                        }}
                    >
                        Fill
                    </Button>
                </Stack>

                <Button
                    fullWidth
                    variant="outlined"
                    onClick={loginDemo}
                    disabled={submitting}
                    sx={{
                        mt: 1.5,
                        fontSize: 13,
                        borderColor: "#27272a",
                        color: "#fafafa",
                        "&:hover": {
                            borderColor: "#3f3f46",
                            bgcolor: "transparent",
                        },
                    }}
                >
                    Continue with Demo Account
                </Button>
            </Box>

            <Button
                fullWidth
                sx={{ mt: 1.5, color: "text.secondary", fontSize: 13 }}
                onClick={() => navigate("/register")}
                disabled={submitting}
            >
                Don’t have an account? Register
            </Button>
        </AuthLayout>
    );
}

export default LoginPage;
