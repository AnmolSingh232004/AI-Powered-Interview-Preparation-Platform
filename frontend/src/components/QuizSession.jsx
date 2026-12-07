import { useCallback, useEffect, useRef, useState } from "react";
import { Box, LinearProgress, Stack, Typography } from "@mui/material";
import QuestionCard from "./QuestionCard";
import QuestionNavigator from "./QuestionNavigator";
import QuizFooter from "./QuizFooter";

const errorSx = {
    mt: 2,
    p: 1.5,
    borderRadius: 1.5,
    border: "1px solid rgba(248,113,113,0.25)",
    bgcolor: "rgba(248,113,113,0.08)",
    color: "#f87171",
    fontSize: 13,
};

const formatTime = (total) =>
    `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;

function QuizSession({
    questions,
    answers,
    flagged,
    currentIndex,
    elapsed,
    timedMode,
    error,
    onSelectOption,
    onNavigate,
    onToggleFlag,
    onSubmit,
}) {
    const [showWarning, setShowWarning] = useState(false);
    const timedOutRef = useRef(false);

    const question = questions[currentIndex];
    const unansweredCount = answers.filter((answer) => answer === -1).length;
    const flaggedCount = flagged.filter(Boolean).length;
    const remainingSeconds = Math.max(0, questions.length * 60 - elapsed);
    const timerColor = !timedMode
        ? "#a1a1aa"
        : remainingSeconds < 15
            ? "#f87171"
            : remainingSeconds < 60
                ? "#fbbf24"
                : "#a1a1aa";

    const requestSubmit = useCallback(() => {
        if (unansweredCount > 0 || flaggedCount > 0) {
            setShowWarning(true);
            return;
        }
        onSubmit();
    }, [unansweredCount, flaggedCount, onSubmit]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.metaKey || event.ctrlKey || event.altKey) return;
            const tag = event.target.tagName;
            if (
                tag === "INPUT" ||
                tag === "TEXTAREA" ||
                tag === "SELECT" ||
                event.target.isContentEditable
            ) {
                return;
            }

            const key = event.key.toLowerCase();
            const optionIndex = ["1", "2", "3", "4", "a", "b", "c", "d"].indexOf(key) % 4;

            if (optionIndex >= 0) {
                event.preventDefault();
                onSelectOption(optionIndex);
            } else if (event.key === "ArrowLeft" && currentIndex > 0) {
                event.preventDefault();
                onNavigate(currentIndex - 1);
            } else if (event.key === "ArrowRight" && currentIndex < questions.length - 1) {
                event.preventDefault();
                onNavigate(currentIndex + 1);
            } else if (key === "0" || key === "backspace") {
                event.preventDefault();
                onSelectOption(-1);
            } else if (key === "f") {
                event.preventDefault();
                onToggleFlag(currentIndex);
            } else if (event.key === "Enter") {
                event.preventDefault();
                if (currentIndex < questions.length - 1) {
                    onNavigate(currentIndex + 1);
                } else {
                    requestSubmit();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [currentIndex, questions.length, onSelectOption, onNavigate, onToggleFlag, requestSubmit]);

    useEffect(() => {
        if (!timedMode || timedOutRef.current || remainingSeconds > 0) return;
        timedOutRef.current = true;
        onSubmit();
    }, [timedMode, remainingSeconds, onSubmit]);

    if (!question) return null;

    const warningParts = [];
    if (unansweredCount > 0) warningParts.push(`${unansweredCount} question(s) unanswered`);
    if (flaggedCount > 0) warningParts.push(`${flaggedCount} flagged for review`);

    return (
        <Box>
            <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                <Typography sx={{ fontSize: 13, color: "#a1a1aa" }}>
                    Question {currentIndex + 1} of {questions.length}
                </Typography>
                <Typography
                    sx={{ fontSize: 13, color: timerColor, fontFamily: "monospace" }}
                >
                    {formatTime(timedMode ? remainingSeconds : elapsed)}
                </Typography>
            </Stack>

            <LinearProgress
                variant="determinate"
                value={((currentIndex + 1) / questions.length) * 100}
                sx={{
                    height: 2,
                    borderRadius: 1,
                    bgcolor: "#27272a",
                    mb: 2.5,
                    "& .MuiLinearProgress-bar": { bgcolor: "#fafafa", borderRadius: 1 },
                }}
            />

            <QuestionNavigator
                questions={questions}
                answers={answers}
                flagged={flagged}
                currentIndex={currentIndex}
                onNavigate={onNavigate}
            />

            <QuestionCard
                question={question}
                answer={answers[currentIndex]}
                flagged={flagged[currentIndex]}
                onSelectOption={onSelectOption}
                onClearAnswer={() => onSelectOption(-1)}
                onToggleFlag={() => onToggleFlag(currentIndex)}
            />

            {error && <Box sx={errorSx}>{error}</Box>}

            <QuizFooter
                currentIndex={currentIndex}
                total={questions.length}
                showWarning={showWarning}
                warningText={`${warningParts.join(" · ")}. Submit anyway?`}
                onPrevious={() => onNavigate(currentIndex - 1)}
                onNext={() => onNavigate(currentIndex + 1)}
                onRequestSubmit={requestSubmit}
                onConfirmSubmit={() => {
                    setShowWarning(false);
                    onSubmit();
                }}
                onCancelWarning={() => setShowWarning(false)}
            />
        </Box>
    );
}

export default QuizSession;
