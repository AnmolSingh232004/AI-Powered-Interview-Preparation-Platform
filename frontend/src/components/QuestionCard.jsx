import { Box, Button, ButtonBase, Stack, Typography } from "@mui/material";

const panelSx = {
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const letterSx = {
    width: 22,
    height: 22,
    display: "grid",
    placeItems: "center",
    borderRadius: 0.75,
    border: "1px solid #3f3f46",
    color: "#a1a1aa",
    fontSize: 11,
    fontWeight: 600,
    fontFamily: "monospace",
    flexShrink: 0,
};

const flagSx = (flagged) => ({
    minWidth: 0,
    px: 1,
    py: 0.25,
    fontSize: 12,
    color: flagged ? "#fbbf24" : "#71717a",
    border: "1px solid",
    borderColor: flagged ? "rgba(251,191,36,0.4)" : "#27272a",
    "&:hover": { color: "#fbbf24", bgcolor: "transparent" },
});

const optionSx = (selected) => ({
    width: "100%",
    minHeight: 48,
    display: "flex",
    justifyContent: "flex-start",
    gap: 1.5,
    textAlign: "left",
    px: 1.5,
    py: 1.25,
    borderRadius: 1.5,
    border: "1px solid",
    borderColor: selected ? "#fafafa" : "#27272a",
    bgcolor: selected ? "#18181b" : "transparent",
    "&:hover": { borderColor: "#3f3f46" },
});

function QuestionCard({
    question,
    answer,
    flagged,
    onSelectOption,
    onClearAnswer,
    onToggleFlag,
}) {
    return (
        <Box sx={{ ...panelSx, p: { xs: 2, sm: 3 } }}>
            <Stack direction="row" spacing={2} sx={{ mb: 2.5 }}>
                <Typography sx={{ flex: 1, fontSize: 16, lineHeight: 1.6, color: "#fafafa" }}>
                    {question.question}
                </Typography>
                <Button size="small" onClick={onToggleFlag} sx={flagSx(flagged)}>
                    {flagged ? "Flagged" : "Flag"}
                </Button>
            </Stack>

            <Stack spacing={1}>
                {question.options.map((option, index) => (
                    <ButtonBase
                        key={index}
                        onClick={() => onSelectOption(index)}
                        sx={optionSx(answer === index)}
                    >
                        <Box sx={letterSx}>{String.fromCharCode(65 + index)}</Box>
                        <Typography sx={{ fontSize: 14, color: "#fafafa", lineHeight: 1.5 }}>
                            {option}
                        </Typography>
                    </ButtonBase>
                ))}
            </Stack>

            {answer !== -1 && (
                <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
                    <Button
                        size="small"
                        onClick={onClearAnswer}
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
            )}
        </Box>
    );
}

export default QuestionCard;
