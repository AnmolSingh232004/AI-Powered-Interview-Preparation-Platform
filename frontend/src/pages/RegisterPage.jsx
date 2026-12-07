import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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

const getStrength = (password) => {
    if (password.length < 6) {
        return { label: "Weak", value: 33, color: "#f87171" };
    }
    if (
        password.length >= 10 ||
        (/[a-zA-Z]/.test(password) && /\d/.test(password))
    ) {
        return { label: "Strong", value: 100, color: "#34d399" };
    }
    return { label: "Fair", value: 66, color: "#fbbf24" };
};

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
        <Typography sx={{ fontSize: 12, color: met ? "#34d399" : "#71717a" }}>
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
    const strength = getStrength(password);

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
            await apiRequest("/api/auth/register", {
                method: "POST",
                body: { email, password },
            });
            navigate("/login", { state: { registered: true } });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout subtitle="Create your account.">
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

                <Box>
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

                    <Stack
                        direction="row"
                        alignItems="center"
                        spacing={1}
                        sx={{ mt: 1.25 }}
                    >
                        <Box
                            sx={{
                                flex: 1,
                                height: 3,
                                borderRadius: 2,
                                bgcolor: "#27272a",
                                overflow: "hidden",
                            }}
                        >
                            <Box
                                sx={{
                                    height: "100%",
                                    width: password
                                        ? `${strength.value}%`
                                        : "0%",
                                    bgcolor: strength.color,
                                    transition: "width 150ms ease",
                                }}
                            />
                        </Box>
                        <Typography
                            sx={{
                                fontSize: 11,
                                color: password ? strength.color : "#71717a",
                                minWidth: 36,
                            }}
                        >
                            {password ? strength.label : "Weak"}
                        </Typography>
                    </Stack>
                </Box>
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
                onClick={register}
                disabled={submitting}
            >
                {submitting ? "Creating account..." : "Create account"}
            </Button>

            <Button
                fullWidth
                sx={{ mt: 1.5, color: "text.secondary", fontSize: 13 }}
                onClick={() => navigate("/login")}
                disabled={submitting}
            >
                Already have an account? Sign in
            </Button>
        </AuthLayout>
    );
}

export default RegisterPage;
