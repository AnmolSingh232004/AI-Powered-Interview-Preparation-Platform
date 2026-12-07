import { useState } from "react";
import { Box, ButtonBase, Stack, Typography } from "@mui/material";

const panelSx = {
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const FILTERS = [
    { key: "all", label: "All" },
    { key: "incorrect", label: "Incorrect" },
    { key: "skipped", label: "Skipped" },
    { key: "flagged", label: "Flagged" },
];

const pillSx = (active) => ({
    px: 1.25,
    py: 0.5,
    borderRadius: 1.5,
    border: "1px solid",
    borderColor: active ? "#fafafa" : "#27272a",
    color: active ? "#fafafa" : "#a1a1aa",
    fontSize: 12,
    "&:hover": { borderColor: "#3f3f46" },
});

const statusOf = (question, answer) => {
    if (answer === -1) {
        return {
            label: "Skipped",
            sx: { color: "#a1a1aa", bgcolor: "rgba(161,161,170,0.08)", borderColor: "#3f3f46" },
        };
    }
    if (answer === question.correctOptionIndex) {
        return {
            label: "Correct",
            sx: {
                color: "#4ade80",
                bgcolor: "rgba(74,222,128,0.08)",
                borderColor: "rgba(74,222,128,0.25)",
            },
        };
    }
    return {
        label: "Incorrect",
        sx: {
            color: "#f87171",
            bgcolor: "rgba(248,113,113,0.08)",
            borderColor: "rgba(248,113,113,0.25)",
        },
    };
};

function ReviewList({ questions, answers, flagged }) {
    const [filter, setFilter] = useState("all");

    const counts = {
        all: questions.length,
        incorrect: questions.filter(
            (question, index) =>
                answers[index] !== -1 && answers[index] !== question.correctOptionIndex
        ).length,
        skipped: answers.filter((answer) => answer === -1).length,
        flagged: flagged.filter(Boolean).length,
    };

    const visible = questions
        .map((question, index) => ({ question, index, answer: answers[index] }))
        .filter(({ question, index, answer }) => {
            if (filter === "incorrect") {
                return answer !== -1 && answer !== question.correctOptionIndex;
            }
            if (filter === "skipped") return answer === -1;
            if (filter === "flagged") return flagged[index];
            return true;
        });

    return (
        <Box sx={{ mt: 3 }}>
            <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>Review</Typography>

            <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 1.5 }}>
                {FILTERS.map(({ key, label }) => (
                    <ButtonBase
                        key={key}
                        onClick={() => setFilter(key)}
                        sx={pillSx(filter === key)}
                    >
                        {label} ({counts[key]})
                    </ButtonBase>
                ))}
            </Stack>

            <Stack spacing={1.5}>
                {visible.map(({ question, index, answer }) => {
                    const status = statusOf(question, answer);
                    return (
                        <Box key={index} sx={{ ...panelSx, p: 2 }}>
                            <Stack
                                direction="row"
                                justifyContent="space-between"
                                alignItems="flex-start"
                                spacing={2}
                            >
                                <Typography
                                    sx={{ fontSize: 14, color: "#fafafa", lineHeight: 1.5 }}
                                >
                                    {index + 1}. {question.question}
                                </Typography>
                                <Stack direction="row" spacing={0.75} alignItems="center">
                                    {flagged[index] && (
                                        <Box
                                            sx={{
                                                width: 6,
                                                height: 6,
                                                borderRadius: "50%",
                                                bgcolor: "#fbbf24",
                                            }}
                                        />
                                    )}
                                    <Box
                                        sx={{
                                            px: 1,
                                            py: 0.25,
                                            borderRadius: 1,
                                            border: "1px solid",
                                            fontSize: 11,
                                            fontWeight: 600,
                                            whiteSpace: "nowrap",
                                            ...status.sx,
                                        }}
                                    >
                                        {status.label}
                                    </Box>
                                </Stack>
                            </Stack>
                            <Typography sx={{ fontSize: 13, color: "#a1a1aa", mt: 1.5 }}>
                                Your answer:{" "}
                                <Box component="span" sx={{ color: "#fafafa" }}>
                                    {answer === -1 ? "Skipped" : question.options[answer]}
                                </Box>
                            </Typography>
                            <Typography sx={{ fontSize: 13, color: "#a1a1aa", mt: 0.5 }}>
                                Correct answer:{" "}
                                <Box component="span" sx={{ color: "#fafafa" }}>
                                    {question.options[question.correctOptionIndex]}
                                </Box>
                            </Typography>
                        </Box>
                    );
                })}
                {visible.length === 0 && (
                    <Typography sx={{ fontSize: 13, color: "#71717a" }}>
                        No questions match this filter.
                    </Typography>
                )}
            </Stack>
        </Box>
    );
}

export default ReviewList;
