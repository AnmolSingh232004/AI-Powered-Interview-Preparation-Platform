import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import FeedbackMarkdown from "./FeedbackMarkdown";
import ReviewList from "./ReviewList";

const panelSx = {
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const formatTime = (total) =>
    `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

function QuizResult({ result, questions, answers, flagged, elapsed, onRetake, onNewSession }) {
    const [copied, setCopied] = useState(false);
    const feedbackText = result.feedback ?? result.aiFeedback;

    const copyFeedback = async () => {
        if (!feedbackText) return;
        try {
            await navigator.clipboard.writeText(feedbackText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setCopied(false);
        }
    };

    return (
        <Box>
            <Stack
                direction={{ xs: "column", sm: "row" }}
                alignItems={{ sm: "center" }}
                justifyContent="space-between"
                spacing={2}
            >
                <Box>
                    <Typography sx={{ fontSize: 13, color: "#a1a1aa" }}>
                        Session complete
                    </Typography>
                    <Stack direction="row" alignItems="baseline" spacing={1.5}>
                        <Typography
                            sx={{
                                fontSize: 40,
                                fontWeight: 600,
                                letterSpacing: "-0.03em",
                                color: "#fafafa",
                            }}
                        >
                            {result.correctAnswers} / {result.totalQuestions}
                        </Typography>
                        <Box
                            sx={{
                                px: 1,
                                py: 0.25,
                                borderRadius: 1,
                                border: "1px solid #27272a",
                                color: "#a1a1aa",
                                fontSize: 12,
                            }}
                        >
                            {result.scorePercentage.toFixed(0)}%
                        </Box>
                    </Stack>
                    <Typography sx={{ fontSize: 13, color: "#a1a1aa", mt: 0.5 }}>
                        Time taken {formatTime(elapsed)}
                    </Typography>
                </Box>

                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Button
                        variant="outlined"
                        onClick={onRetake}
                        sx={{
                            borderColor: "#27272a",
                            color: "#fafafa",
                            "&:hover": { borderColor: "#3f3f46", bgcolor: "transparent" },
                        }}
                    >
                        Retake Quiz
                    </Button>
                    <Button variant="contained" onClick={onNewSession}>
                        New Session
                    </Button>
                </Stack>
            </Stack>

            <Box sx={{ ...panelSx, mt: 3, p: 3 }}>
                <Stack
                    direction="row"
                    alignItems="center"
                    justifyContent="space-between"
                    sx={{ mb: 1 }}
                >
                    <Typography sx={{ fontSize: 15, fontWeight: 600 }}>AI Feedback</Typography>
                    <Button
                        size="small"
                        onClick={copyFeedback}
                        sx={{
                            minWidth: 0,
                            fontSize: 12,
                            color: copied ? "#34d399" : "#a1a1aa",
                            "&:hover": { color: "#fafafa", bgcolor: "transparent" },
                        }}
                    >
                        {copied ? "Copied" : "Copy"}
                    </Button>
                </Stack>
                <FeedbackMarkdown text={feedbackText} />
            </Box>

            <ReviewList questions={questions} answers={answers} flagged={flagged} />
        </Box>
    );
}

export default QuizResult;
