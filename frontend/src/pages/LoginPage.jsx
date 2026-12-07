import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    InputAdornment,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DEMO_EMAIL = "demo@interviewai.dev";
const DEMO_PASSWORD = "demo123";

const readBody = async (response) => {
    const raw = await response.text();
    if (!raw) return {};
    try {
        return JSON.parse(raw);
    } catch {
        return { message: raw };
    }
};

const BrandMark = () => (
    <Box
        component="svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
    >
        <rect
            x="1.5"
            y="1.5"
            width="21"
            height="21"
            rx="6"
            stroke="#fafafa"
            strokeWidth="1.5"
        />
        <path
            d="M8 15.5L12 8L16 15.5"
            stroke="#fafafa"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M9.75 13H14.25"
            stroke="#fafafa"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
    </Box>
);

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
    const passwordValid = password.length > 0;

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
        if (!passwordValid) {
            setError("Enter your password.");
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(
                import.meta.env.VITE_API_URL + "/api/auth/login",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                }
            );
            const body = await readBody(response);

            if (!response.ok) {
                setError(body.message || "Invalid email or password");
                return;
            }
            if (!body.token) {
                setError("Invalid email or password");
                return;
            }

            storeSession(body.token);
        } catch {
            setError("Unable to reach server. Please try again.");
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

        try {
            const loginUrl = import.meta.env.VITE_API_URL + "/api/auth/login";
            const registerUrl =
                import.meta.env.VITE_API_URL + "/api/auth/register";

            let response = await fetch(loginUrl, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: DEMO_EMAIL,
                    password: DEMO_PASSWORD,
                }),
            });

            if (response.status === 401) {
                await response.text();

                await fetch(registerUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: DEMO_EMAIL,
                        password: DEMO_PASSWORD,
                    }),
                });

                response = await fetch(loginUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        email: DEMO_EMAIL,
                        password: DEMO_PASSWORD,
                    }),
                });
            }

            const body = await readBody(response);

            if (!response.ok || !body.token) {
                setError(
                    body.message || "Demo login failed. Please try again."
                );
                return;
            }

            storeSession(body.token);
        } catch {
            setError("Unable to reach server. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                bgcolor: "background.default",
                backgroundImage:
                    "radial-gradient(ellipse 80% 45% at 50% -10%, rgba(255,255,255,0.06), transparent)",
                px: 2,
            }}
        >
            <Container maxWidth="sm">
                <Card
                    sx={{
                        p: { xs: 3, sm: 4 },
                        bgcolor: "#111113",
                        border: "1px solid #27272a",
                        borderRadius: 3,
                        boxShadow: "none",
                    }}
                >
                    <CardContent sx={{ p: 0 }}>
                        <Stack
                            direction="row"
                            spacing={1}
                            alignItems="center"
                            sx={{ mb: 0.5 }}
                        >
                            <BrandMark />
                            <Typography
                                sx={{
                                    fontSize: 20,
                                    fontWeight: 600,
                                    letterSpacing: "-0.02em",
                                    color: "#fafafa",
                                }}
                            >
                                InterviewAI
                            </Typography>
                        </Stack>
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: 14,
                                mt: 0.5,
                                mb: 3,
                            }}
                        >
                            Sign in to continue.
                        </Typography>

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
                                                        setShowPassword(
                                                            (prev) => !prev
                                                        )
                                                    }
                                                    sx={{
                                                        minWidth: 0,
                                                        p: 0.5,
                                                        fontSize: 12,
                                                        color: "#a1a1aa",
                                                        "&:hover": {
                                                            color: "#fafafa",
                                                            bgcolor:
                                                                "transparent",
                                                        },
                                                    }}
                                                >
                                                    {showPassword
                                                        ? "Hide"
                                                        : "Show"}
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
                                    border:
                                        "1px solid rgba(248,113,113,0.25)",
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
                            <Box
                                sx={{
                                    flex: 1,
                                    height: "1px",
                                    bgcolor: "#27272a",
                                }}
                            />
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
                            <Box
                                sx={{
                                    flex: 1,
                                    height: "1px",
                                    bgcolor: "#27272a",
                                }}
                            />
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
                                        sx={{
                                            fontSize: 12,
                                            color: "#a1a1aa",
                                            mb: 0.5,
                                        }}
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
                            sx={{
                                mt: 1.5,
                                color: "text.secondary",
                                fontSize: 13,
                            }}
                            onClick={() => navigate("/register")}
                            disabled={submitting}
                        >
                            Don’t have an account? Register
                        </Button>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}

export default LoginPage;
