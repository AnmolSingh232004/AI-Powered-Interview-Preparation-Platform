import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const RuleIndicator = ({ met, label }) => (
    <Stack direction="row" spacing={1} alignItems="center">
        <Box sx={{ width: 12, display: "grid", placeItems: "center" }}>
            {met ? (
                <Box
                    component="svg"
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M2 6.5L4.5 9L10 3.5"
                        stroke="#34d399"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </Box>
            ) : (
                <Box
                    sx={{
                        width: 5,
                        height: 5,
                        borderRadius: "50%",
                        bgcolor: "#71717a",
                    }}
                />
            )}
        </Box>
        <Typography
            sx={{ fontSize: 12, color: met ? "#34d399" : "#71717a" }}
        >
            {label}
        </Typography>
    </Stack>
);

function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const emailValid = EMAIL_REGEX.test(email);
    const passwordValid = password.length >= 6;

    useEffect(() => {
        if (localStorage.getItem("token")) {
            navigate("/dashboard", { replace: true });
        }
    }, [navigate]);

    const register = async () => {
        setError("");

        if (!emailValid || !passwordValid) {
            setError(
                "Please enter a valid email and a password of at least 6 characters."
            );
            return;
        }

        setSubmitting(true);

        try {
            const response = await fetch(
                import.meta.env.VITE_API_URL + "/api/auth/register",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                }
            );
            const body = await readBody(response);

            if (!response.ok) {
                setError(body.message || "Register failed.");
                return;
            }

            navigate("/login", { state: { registered: true } });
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
                            Create your account.
                        </Typography>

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

                            <Box>
                                <TextField
                                    fullWidth
                                    type={showPassword ? "text" : "password"}
                                    label="Password"
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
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

                                <Stack spacing={0.5} sx={{ mt: 1 }}>
                                    <RuleIndicator
                                        met={emailValid}
                                        label="Valid email address"
                                    />
                                    <RuleIndicator
                                        met={passwordValid}
                                        label="At least 6 characters"
                                    />
                                </Stack>
                            </Box>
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
                            onClick={register}
                            disabled={submitting}
                        >
                            {submitting
                                ? "Creating account..."
                                : "Create account"}
                        </Button>

                        <Button
                            fullWidth
                            sx={{
                                mt: 1.5,
                                color: "text.secondary",
                                fontSize: 13,
                            }}
                            onClick={() => navigate("/login")}
                            disabled={submitting}
                        >
                            Already have an account? Sign in
                        </Button>
                    </CardContent>
                </Card>
            </Container>
        </Box>
    );
}

export default RegisterPage;
