import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    MenuItem,
    Stack,
    TextField,
    Typography,
} from "@mui/material";

function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState("USER");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const register = async () => {
        setError("");

        try {
            const response = await fetch(import.meta.env.VITE_API_URL + "/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email,
                    password,
                    role
                }),
            });
            const raw = await response.text();

            if (!response.ok) {
                let message = raw;
                try {
                    const data = JSON.parse(raw);
                    message = data.message || raw;
                } catch {
                    // plain text or empty response - use raw text as-is
                }
                setError(message || "Register failed.");
                return;
            }

            // After successful register -> go to login
            navigate("/login");

        } catch {
            setError("Unable to reach server. Please try again.");
        }
    };

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                bgcolor: "background.default",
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
                        <Typography sx={{ color: "text.secondary", fontSize: 14, mt: 0.5, mb: 3 }}>
                            Create your account.
                        </Typography>

                        <Stack spacing={2}>
                            <TextField
                                fullWidth
                                label="Email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />

                            <TextField
                                fullWidth
                                type="password"
                                label="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />

                            <TextField
                                select
                                fullWidth
                                label="Role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <MenuItem value="USER" sx={{ fontSize: 14 }}>
                                    User
                                </MenuItem>
                            </TextField>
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
                        >
                            Create account
                        </Button>

                        <Button
                            fullWidth
                            sx={{ mt: 1.5, color: "text.secondary", fontSize: 13 }}
                            onClick={() => navigate("/login")}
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
