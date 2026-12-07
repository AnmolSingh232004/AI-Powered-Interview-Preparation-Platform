import { Box, Button, Container, Stack, Typography } from "@mui/material";

const headerSx = {
    position: "sticky",
    top: 0,
    zIndex: 10,
    borderBottom: "1px solid #27272a",
    bgcolor: "rgba(9,9,11,0.85)",
    backdropFilter: "blur(8px)",
};

function AppHeader({ onLogout }) {
    return (
        <Box component="header" sx={headerSx}>
            <Container maxWidth="md">
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ height: 60 }}
                >
                    <Typography
                        sx={{
                            fontSize: 15,
                            fontWeight: 600,
                            letterSpacing: "-0.01em",
                            color: "#fafafa",
                        }}
                    >
                        InterviewAI
                    </Typography>
                    <Button
                        size="small"
                        onClick={onLogout}
                        sx={{
                            color: "#a1a1aa",
                            fontSize: 13,
                            "&:hover": { color: "#fafafa", bgcolor: "transparent" },
                        }}
                    >
                        Sign out
                    </Button>
                </Stack>
            </Container>
        </Box>
    );
}

export default AppHeader;
