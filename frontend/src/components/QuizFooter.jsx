import { Box, Button, Stack, Typography } from "@mui/material";

const warningSx = {
    mt: 2,
    p: 1.5,
    borderRadius: 1.5,
    border: "1px solid rgba(251,191,36,0.25)",
    bgcolor: "rgba(251,191,36,0.08)",
};

function QuizFooter({
    currentIndex,
    total,
    showWarning,
    warningText,
    onPrevious,
    onNext,
    onRequestSubmit,
    onConfirmSubmit,
    onCancelWarning,
}) {
    return (
        <>
            {showWarning && (
                <Box sx={warningSx}>
                    <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1.5}
                        alignItems={{ sm: "center" }}
                        justifyContent="space-between"
                    >
                        <Typography sx={{ fontSize: 13, color: "#fbbf24" }}>
                            {warningText}
                        </Typography>
                        <Stack direction="row" spacing={1}>
                            <Button
                                size="small"
                                variant="contained"
                                sx={{ fontSize: 12 }}
                                onClick={onConfirmSubmit}
                            >
                                Confirm Submit
                            </Button>
                            <Button
                                size="small"
                                sx={{ fontSize: 12, color: "#a1a1aa" }}
                                onClick={onCancelWarning}
                            >
                                Cancel
                            </Button>
                        </Stack>
                    </Stack>
                </Box>
            )}

            <Stack direction="row" justifyContent="space-between" sx={{ mt: 2 }}>
                <Button
                    disabled={currentIndex === 0}
                    onClick={onPrevious}
                    sx={{ color: "#a1a1aa" }}
                >
                    Previous
                </Button>
                {currentIndex === total - 1 ? (
                    <Button variant="contained" onClick={onRequestSubmit}>
                        Submit Test
                    </Button>
                ) : (
                    <Button variant="contained" onClick={onNext}>
                        Next
                    </Button>
                )}
            </Stack>

            <Typography sx={{ mt: 1.5, fontSize: 11, color: "#52525b", textAlign: "center" }}>
                1–4 or A–D to answer · ← → to navigate · F to flag · Enter to advance
            </Typography>
        </>
    );
}

export default QuizFooter;
