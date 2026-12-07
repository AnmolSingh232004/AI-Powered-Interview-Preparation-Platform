import { Box, ButtonBase, Stack } from "@mui/material";

const dotSx = {
    position: "absolute",
    top: -2,
    right: -2,
    width: 6,
    height: 6,
    borderRadius: "50%",
    bgcolor: "#fbbf24",
};

const navSx = (selected, answered) => ({
    position: "relative",
    minWidth: 28,
    height: 28,
    borderRadius: 1,
    border: "1px solid",
    borderColor: selected ? "#fafafa" : "#27272a",
    bgcolor: answered && !selected ? "#fafafa" : "transparent",
    color: answered && !selected ? "#09090b" : selected ? "#fafafa" : "#a1a1aa",
    fontSize: 12,
    fontWeight: 500,
    "&:hover": { borderColor: "#3f3f46" },
});

function QuestionNavigator({ questions, answers, flagged, currentIndex, onNavigate }) {
    return (
        <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 3 }}>
            {questions.map((_, index) => (
                <ButtonBase
                    key={index}
                    onClick={() => onNavigate(index)}
                    sx={navSx(index === currentIndex, answers[index] !== -1)}
                >
                    {index + 1}
                    {flagged[index] && <Box sx={dotSx} />}
                </ButtonBase>
            ))}
        </Stack>
    );
}

export default QuestionNavigator;
