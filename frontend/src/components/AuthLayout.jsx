import { Box, Card, CardContent, Typography } from "@mui/material";

function AuthLayout({ subtitle, children }) {
    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "background.default",
                backgroundImage:
                    "radial-gradient(ellipse 80% 45% at 50% -10%, rgba(255,255,255,0.06), transparent)",
                px: 2,
            }}
        >
            <Card
                sx={{
                    width: "100%",
                    maxWidth: 400,
                    p: 4,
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
                    {subtitle && (
                        <Typography
                            sx={{
                                color: "text.secondary",
                                fontSize: 14,
                                mt: 0.5,
                                mb: 3,
                            }}
                        >
                            {subtitle}
                        </Typography>
                    )}
                    {children}
                </CardContent>
            </Card>
        </Box>
    );
}

export default AuthLayout;
