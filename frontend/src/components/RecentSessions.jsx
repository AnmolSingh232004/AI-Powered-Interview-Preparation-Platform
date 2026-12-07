import { Box, Button, Stack, Typography } from "@mui/material";

const panelSx = {
    mt: 3,
    p: 2,
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const formatDuration = (seconds = 0) =>
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

function RecentSessions({ sessions, onClear }) {
    if (sessions.length === 0) return null;

    return (
        <Box sx={panelSx}>
            <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                sx={{ mb: 1.5 }}
            >
                <Typography sx={{ fontSize: 13, fontWeight: 600, color: "#fafafa" }}>
                    Recent Sessions
                </Typography>
                <Button
                    size="small"
                    onClick={onClear}
                    sx={{
                        minWidth: 0,
                        fontSize: 12,
                        color: "#71717a",
                        "&:hover": { color: "#fafafa", bgcolor: "transparent" },
                    }}
                >
                    Clear
                </Button>
            </Stack>

            <Stack spacing={1}>
                {sessions.map((session) => (
                    <Stack
                        key={session.id}
                        direction="row"
                        alignItems="center"
                        spacing={1}
                    >
                        <Typography
                            noWrap
                            sx={{ flex: 1, fontSize: 13, color: "#fafafa" }}
                        >
                            {session.role}
                        </Typography>
                        <Box
                            sx={{
                                px: 0.75,
                                py: 0.1,
                                borderRadius: 0.75,
                                border: "1px solid #27272a",
                                color: "#a1a1aa",
                                fontSize: 10,
                                whiteSpace: "nowrap",
                            }}
                        >
                            {session.difficulty}
                        </Box>
                        <Typography
                            sx={{
                                minWidth: 38,
                                textAlign: "right",
                                fontSize: 12,
                                color: "#a1a1aa",
                                fontFamily: "monospace",
                            }}
                        >
                            {session.score}/{session.total}
                        </Typography>
                        <Typography
                            sx={{
                                minWidth: 38,
                                textAlign: "right",
                                fontSize: 11,
                                color: "#71717a",
                                fontFamily: "monospace",
                            }}
                        >
                            {formatDuration(session.elapsedSeconds)}
                        </Typography>
                    </Stack>
                ))}
            </Stack>
        </Box>
    );
}

export default RecentSessions;
