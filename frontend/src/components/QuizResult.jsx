import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";
import FeedbackMarkdown from "./FeedbackMarkdown";
import ReviewList from "./ReviewList";

const panelSx = {
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const outlineSx = {
    borderColor: "#27272a",
    color: "#fafafa",
    "&:hover": { borderColor: "#3f3f46", bgcolor: "transparent" },
};

const formatTime = (total) =>
    `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

const copySx = (done) => ({
    minWidth: 0,
    fontSize: 12,
    color: done ? "#34d399" : "#a1a1aa",
    "&:hover": { color: "#fafafa", bgcolor: "transparent" },
});

function QuizResult({
    result,
    questions,
    answers,
    flagged,
    elapsed,
    role,
    difficulty,
    onRetake,
    onRetryMissed,
    onNewSession,
}) {
    const [copied, setCopied] = useState(false);
    const [scoreCopied, setScoreCopied] = useState(false);
    const feedbackText = result.feedback ?? result.aiFeedback;
    const missedQuestions = questions.filter(
        (question, index) => answers[index] !== question.correctOptionIndex
    );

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

    const copyScore = async () => {
        const score = result.score ?? result.correctAnswers;
        const summary = `InterviewAI — ${role} (${difficulty}): ${score}/${result.totalQuestions} (${Math.round(result.scorePercentage)}%) in ${formatTime(elapsed)}`;
        try {
            await navigator.clipboard.writeText(summary);
            setScoreCopied(true);
            setTimeout(() => setScoreCopied(false), 1500);
        } catch {
            setScoreCopied(false);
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
                    {missedQuestions.length > 0 && (
                        <Button
                            variant="outlined"
                            onClick={() => onRetryMissed(missedQuestions)}
                            sx={outlineSx}
                        >
                            Retry Missed ({missedQuestions.length})
                        </Button>
                    )}
                    <Button variant="outlined" onClick={onRetake} sx={outlineSx}>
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
                    <Stack direction="row" spacing={1} alignItems="center">
                        <Button
                            size="small"
                            onClick={copyScore}
                            sx={copySx(scoreCopied)}
                        >
                            {scoreCopied ? "Copied" : "Share Score"}
                        </Button>
                        <Button
                            size="small"
                            onClick={copyFeedback}
                            sx={copySx(copied)}
                        >
                            {copied ? "Copied" : "Copy"}
                        </Button>
                    </Stack>
                </Stack>
                <FeedbackMarkdown text={feedbackText} />
            </Box>

            <ReviewList questions={questions} answers={answers} flagged={flagged} />
        </Box>
    );
}

export default QuizResult;
