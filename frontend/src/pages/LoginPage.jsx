import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    Card,
    CardContent,
    Container,
    TextField,
    Typography,
} from "@mui/material";

function LoginPage({ setIsLoggedIn }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const login = async () => {
        setError("");

        try {
            const response = await fetch(import.meta.env.VITE_API_URL+ "/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const raw = await response.text();

            if (!response.ok) {
                let message = raw;
                try {
                    const data = JSON.parse(raw);
                    message = data.message || raw;
                } catch (parseError) {
                    // plain text or empty response - use raw text as-is
                }
                setError(message || "Invalid email or password");
                return;
            }

            let data = {};
            if (raw) {
                try {
                    data = JSON.parse(raw);
                } catch (parseError) {
                    // empty or non-JSON success body
                }
            }

            localStorage.setItem("token", data.token);
            setIsLoggedIn(true);
            navigate("/dashboard");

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
                background:
                    "radial-gradient(circle at top, #1e293b, #020617)",
            }}
        >
            <Container maxWidth="sm">
                <Card sx={{ p: 4 }}>
                    <CardContent>

                        <Typography variant="h4" align="center" gutterBottom>
                            🤖 InterviewAI
                        </Typography>

                        <Typography
                            align="center"
                            color="text.secondary"
                            mb={4}
                        >
                            Login to your account
                        </Typography>

                        <TextField
                            fullWidth
                            label="Email"
                            margin="normal"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />

                        <TextField
                            fullWidth
                            type="password"
                            label="Password"
                            margin="normal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />

                        {error && (
                            <Typography color="error" mt={2}>
                                {error}
                            </Typography>
                        )}

                        <Button
                            fullWidth
                            variant="contained"
                            size="large"
                            sx={{ mt: 4 }}
                            onClick={login}
                        >
                            Login
                        </Button>

                        {/* 🔥 NEW REGISTER REDIRECT */}
                        <Button
                            fullWidth
                            sx={{ mt: 2 }}
                            onClick={() => navigate("/register")}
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
