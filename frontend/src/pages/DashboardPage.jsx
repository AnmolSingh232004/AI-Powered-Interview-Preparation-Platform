import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Box,
    Button,
    ButtonBase,
    Container,
    LinearProgress,
    MenuItem,
    Select,
    Stack,
    Typography,
} from "@mui/material";
import { apiRequest } from "../api";

const ROLES = [
    "Java Backend",
    "Frontend",
    "Full Stack",
    "DevOps",
    "Data Structures & Algorithms",
];

const DIFFICULTIES = ["Beginner", "Intermediate", "Advanced"];

const COUNTS = [5, 10, 15, 20];

const panelSx = {
    bgcolor: "#111113",
    border: "1px solid #27272a",
    borderRadius: 2,
};

const errorSx = {
    mt: 2,
    p: 1.5,
    borderRadius: 1.5,
    border: "1px solid rgba(248,113,113,0.25)",
    bgcolor: "rgba(248,113,113,0.08)",
    color: "#f87171",
    fontSize: 13,
};

const formatTime = (totalSeconds) => {
    const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
    const seconds = String(totalSeconds % 60).padStart(2, "0");
    return `${minutes}:${seconds}`;
};

const renderInline = (text) =>
    text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
            return (
                <Box key={index} component="strong" sx={{ color: "#fafafa", fontWeight: 600 }}>
                    {part.slice(2, -2)}
                </Box>
            );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
            return (
                <Box
                    key={index}
                    component="code"
                    sx={{
                        px: 0.5,
                        py: 0.1,
                        borderRadius: 0.75,
                        bgcolor: "#18181b",
                        border: "1px solid #27272a",
                        fontFamily: "monospace",
                        fontSize: "0.85em",
                        color: "#fafafa",
                    }}
                >
                    {part.slice(1, -1)}
                </Box>
            );
        }
        return part;
    });

const renderFeedback = (text) => {
    if (!text) return null;
    return text.split("\n").map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("## ")) {
            return (
                <Typography
                    key={index}
                    sx={{ color: "#fafafa", fontSize: 15, fontWeight: 600, mt: 2.5, mb: 0.75 }}
                >
                    {trimmed.slice(3)}
                </Typography>
            );
        }
        if (trimmed.startsWith("- ")) {
            return (
                <Box key={index} sx={{ display: "flex", gap: 1, mb: 0.75 }}>
                    <Box sx={{ color: "#52525b", lineHeight: 1.7 }}>•</Box>
                    <Typography sx={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.7 }}>
                        {renderInline(trimmed.slice(2))}
                    </Typography>
                </Box>
            );
        }
        return (
            <Typography
                key={index}
                sx={{ color: "#a1a1aa", fontSize: 14, lineHeight: 1.7, mb: 0.75 }}
            >
                {renderInline(trimmed)}
            </Typography>
        );
    });
};

const reviewStatus = (question, answer) => {
    if (answer === -1) {
        return {
            label: "Skipped",
            sx: {
                color: "#a1a1aa",
                bgcolor: "rgba(161,161,170,0.08)",
                borderColor: "#3f3f46",
            },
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

function DashboardPage({ setIsLoggedIn }) {
    const [role, setRole] = useState("Java Backend");
    const [difficulty, setDifficulty] = useState("Intermediate");
    const [count, setCount] = useState(5);

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [elapsed, setElapsed] = useState(0);
    const [showSubmitWarning, setShowSubmitWarning] = useState(false);
    const [copied, setCopied] = useState(false);

    const navigate = useNavigate();

    const logout = () => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        navigate("/login");
    };

    const handleAuthFailure = useCallback(() => {
        localStorage.removeItem("token");
        setIsLoggedIn(false);
        navigate("/login");
    }, [navigate, setIsLoggedIn]);

    const resetSession = () => {
        setQuestions([]);
        setAnswers([]);
        setCurrentQuestionIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
        setShowSubmitWarning(false);
        setCopied(false);
    };

    const retakeQuiz = () => {
        setAnswers(new Array(questions.length).fill(-1));
        setCurrentQuestionIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
        setShowSubmitWarning(false);
        setCopied(false);
    };

    const generateQuestions = async () => {
        setLoading(true);
        setResult(null);
        setError("");
        setElapsed(0);
        setShowSubmitWarning(false);

        try {
            const data = await apiRequest("/api/interview/questions", {
                method: "POST",
                token: localStorage.getItem("token"),
                onAuthFailure: handleAuthFailure,
                body: { role, difficulty, count },
            });

            setQuestions(data);
            setAnswers(new Array(data.length).fill(-1));
            setCurrentQuestionIndex(0);
        } catch (err) {
            if (err.message !== "Session expired") {
                setError(err.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleOptionSelect = (optionIndex) => {
        setAnswers((prev) => {
            const copy = [...prev];
            copy[currentQuestionIndex] = optionIndex;
            return copy;
        });
    };

    const submitTest = useCallback(async () => {
        setError("");

        try {
            const data = await apiRequest("/api/interview/submit", {
                method: "POST",
                token: localStorage.getItem("token"),
                onAuthFailure: handleAuthFailure,
                body: { role, difficulty, questions, answers },
            });

            setResult(data);
        } catch (err) {
            if (err.message !== "Session expired") {
                setError(err.message);
            }
        }
    }, [role, difficulty, questions, answers, handleAuthFailure]);

    const requestSubmit = useCallback(() => {
        if (answers.some((answer) => answer === -1)) {
            setShowSubmitWarning(true);
            return;
        }
        submitTest();
    }, [answers, submitTest]);

    useEffect(() => {
        if (questions.length === 0 || result) return undefined;
        const intervalId = setInterval(() => {
            setElapsed((prev) => prev + 1);
        }, 1000);
        return () => clearInterval(intervalId);
    }, [questions.length, result]);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (!questions.length || result) return;
            if (event.metaKey || event.ctrlKey || event.altKey) return;

            const target = event.target;
            const tagName = target.tagName;
            if (
                tagName === "INPUT" ||
                tagName === "TEXTAREA" ||
                tagName === "SELECT" ||
                target.isContentEditable
            ) {
                return;
            }

            const key = event.key.toLowerCase();
            const letterIndex = ["a", "b", "c", "d"].indexOf(key);
            const digitIndex = ["1", "2", "3", "4"].indexOf(key);
            const optionIndex = letterIndex >= 0 ? letterIndex : digitIndex;

            if (optionIndex >= 0) {
                event.preventDefault();
                setAnswers((prev) => {
                    const copy = [...prev];
                    copy[currentQuestionIndex] = optionIndex;
                    return copy;
                });
                return;
            }

            if (event.key === "ArrowLeft") {
                event.preventDefault();
                setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
                return;
            }

            if (event.key === "ArrowRight") {
                event.preventDefault();
                setCurrentQuestionIndex((prev) =>
                    Math.min(questions.length - 1, prev + 1)
                );
                return;
            }

            if (event.key === "Enter") {
                event.preventDefault();
                if (currentQuestionIndex < questions.length - 1) {
                    setCurrentQuestionIndex((prev) => prev + 1);
                } else {
                    requestSubmit();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [questions, currentQuestionIndex, result, requestSubmit]);

    const currentQuestion = questions[currentQuestionIndex];
    const quizActive = questions.length > 0 && !result;
    const feedbackText = result ? result.feedback ?? result.aiFeedback : null;
    const unansweredCount = answers.filter((answer) => answer === -1).length;

    const copyFeedback = async () => {
        if (!feedbackText) return;
        try {
            await navigator.clipboard.writeText(feedbackText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            setError("Unable to copy feedback.");
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
            <Box
                component="header"
                sx={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    borderBottom: "1px solid #27272a",
                    bgcolor: "rgba(9,9,11,0.85)",
                    backdropFilter: "blur(8px)",
                }}
            >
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
                            onClick={logout}
                            sx={{
                                color: "#a1a1aa",
                                fontSize: 13,
                                "&:hover": {
                                    color: "#fafafa",
                                    bgcolor: "transparent",
                                },
                            }}
                        >
                            Sign out
                        </Button>
                    </Stack>
                </Container>
            </Box>

            <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
                {!quizActive && !result && (
                    <Box>
                        <Typography
                            sx={{
                                fontSize: 28,
                                fontWeight: 600,
                                letterSpacing: "-0.02em",
                                color: "#fafafa",
                            }}
                        >
                            Practice interview
                        </Typography>
                        <Typography sx={{ color: "text.secondary", fontSize: 14, mt: 0.5, mb: 3 }}>
                            Generate role-specific questions and get instant feedback.
                        </Typography>

                        <Box sx={{ ...panelSx, p: 2 }}>
                            <Stack
                                direction={{ xs: "column", md: "row" }}
                                spacing={1.5}
                                alignItems={{ md: "center" }}
                            >
                                <Select
                                    size="small"
                                    value={role}
                                    onChange={(e) => setRole(e.target.value)}
                                    sx={{ minWidth: 190, fontSize: 14 }}
                                >
                                    {ROLES.map((option) => (
                                        <MenuItem key={option} value={option} sx={{ fontSize: 14 }}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </Select>

                                <Select
                                    size="small"
                                    value={difficulty}
                                    onChange={(e) => setDifficulty(e.target.value)}
                                    sx={{ minWidth: 150, fontSize: 14 }}
                                >
                                    {DIFFICULTIES.map((option) => (
                                        <MenuItem key={option} value={option} sx={{ fontSize: 14 }}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </Select>

                                <Stack direction="row" spacing={0.5}>
                                    {COUNTS.map((value) => (
                                        <ButtonBase
                                            key={value}
                                            onClick={() => setCount(value)}
                                            sx={{
                                                px: 1.5,
                                                py: 0.75,
                                                borderRadius: 1.5,
                                                border: "1px solid",
                                                borderColor:
                                                    count === value ? "#fafafa" : "#27272a",
                                                color:
                                                    count === value ? "#fafafa" : "#a1a1aa",
                                                fontSize: 13,
                                                fontWeight: 500,
                                                "&:hover": { borderColor: "#3f3f46" },
                                            }}
                                        >
                                            {value}
                                        </ButtonBase>
                                    ))}
                                </Stack>

                                <Button
                                    variant="contained"
                                    onClick={generateQuestions}
                                    disabled={loading}
                                    sx={{ ml: { md: "auto" }, px: 2.5 }}
                                >
                                    {loading ? "Starting..." : "Start Session"}
                                </Button>
                            </Stack>
                        </Box>

                        {error && <Box sx={errorSx}>{error}</Box>}
                    </Box>
                )}

                {quizActive && currentQuestion && (
                    <Box>
                        <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{ mb: 1 }}
                        >
                            <Typography sx={{ fontSize: 13, color: "#a1a1aa" }}>
                                Question {currentQuestionIndex + 1} of {questions.length}
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: 13,
                                    color: "#a1a1aa",
                                    fontFamily: "monospace",
                                }}
                            >
                                {formatTime(elapsed)}
                            </Typography>
                        </Stack>

                        <LinearProgress
                            variant="determinate"
                            value={((currentQuestionIndex + 1) / questions.length) * 100}
                            sx={{
                                height: 2,
                                borderRadius: 1,
                                bgcolor: "#27272a",
                                mb: 2.5,
                                "& .MuiLinearProgress-bar": {
                                    bgcolor: "#fafafa",
                                    borderRadius: 1,
                                },
                            }}
                        />

                        <Stack direction="row" flexWrap="wrap" gap={0.75} sx={{ mb: 3 }}>
                            {questions.map((_, index) => {
                                const isCurrent = index === currentQuestionIndex;
                                const isAnswered = answers[index] !== -1;
                                return (
                                    <ButtonBase
                                        key={index}
                                        onClick={() => setCurrentQuestionIndex(index)}
                                        sx={{
                                            minWidth: 28,
                                            height: 28,
                                            px: 0.5,
                                            borderRadius: 1,
                                            border: "1px solid",
                                            borderColor: isCurrent ? "#fafafa" : "#27272a",
                                            bgcolor:
                                                isAnswered && !isCurrent
                                                    ? "#fafafa"
                                                    : "transparent",
                                            color:
                                                isAnswered && !isCurrent
                                                    ? "#09090b"
                                                    : isCurrent
                                                        ? "#fafafa"
                                                        : "#a1a1aa",
                                            fontSize: 12,
                                            fontWeight: 500,
                                            "&:hover": { borderColor: "#3f3f46" },
                                        }}
                                    >
                                        {index + 1}
                                    </ButtonBase>
                                );
                            })}
                        </Stack>

                        <Box sx={{ ...panelSx, p: { xs: 2, sm: 3 } }}>
                            <Typography
                                sx={{
                                    fontSize: 16,
                                    lineHeight: 1.6,
                                    color: "#fafafa",
                                    mb: 2.5,
                                }}
                            >
                                {currentQuestion.question}
                            </Typography>

                            <Stack spacing={1}>
                                {currentQuestion.options.map((option, index) => {
                                    const selected = answers[currentQuestionIndex] === index;
                                    return (
                                        <ButtonBase
                                            key={index}
                                            onClick={() => handleOptionSelect(index)}
                                            sx={{
                                                width: "100%",
                                                display: "flex",
                                                alignItems: "center",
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
                                            }}
                                        >
                                            <Box
                                                sx={{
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
                                                }}
                                            >
                                                {String.fromCharCode(65 + index)}
                                            </Box>
                                            <Typography
                                                sx={{
                                                    fontSize: 14,
                                                    color: "#fafafa",
                                                    lineHeight: 1.5,
                                                }}
                                            >
                                                {option}
                                            </Typography>
                                        </ButtonBase>
                                    );
                                })}
                            </Stack>
                        </Box>

                        {error && <Box sx={errorSx}>{error}</Box>}

                        {showSubmitWarning && (
                            <Box
                                sx={{
                                    mt: 2,
                                    p: 1.5,
                                    borderRadius: 1.5,
                                    border: "1px solid rgba(251,191,36,0.25)",
                                    bgcolor: "rgba(251,191,36,0.08)",
                                }}
                            >
                                <Stack
                                    direction={{ xs: "column", sm: "row" }}
                                    spacing={1.5}
                                    alignItems={{ sm: "center" }}
                                    justifyContent="space-between"
                                >
                                    <Typography sx={{ fontSize: 13, color: "#fbbf24" }}>
                                        {unansweredCount} question(s) unanswered. Submit anyway?
                                    </Typography>
                                    <Stack direction="row" spacing={1}>
                                        <Button
                                            size="small"
                                            variant="contained"
                                            onClick={() => {
                                                setShowSubmitWarning(false);
                                                submitTest();
                                            }}
                                            sx={{ fontSize: 12 }}
                                        >
                                            Confirm Submit
                                        </Button>
                                        <Button
                                            size="small"
                                            onClick={() => setShowSubmitWarning(false)}
                                            sx={{ fontSize: 12, color: "#a1a1aa" }}
                                        >
                                            Cancel
                                        </Button>
                                    </Stack>
                                </Stack>
                            </Box>
                        )}

                        <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="center"
                            sx={{ mt: 2 }}
                        >
                            <Button
                                disabled={currentQuestionIndex === 0}
                                onClick={() =>
                                    setCurrentQuestionIndex((prev) => Math.max(0, prev - 1))
                                }
                                sx={{ color: "#a1a1aa" }}
                            >
                                Previous
                            </Button>

                            {currentQuestionIndex < questions.length - 1 ? (
                                <Button
                                    variant="contained"
                                    onClick={() =>
                                        setCurrentQuestionIndex((prev) =>
                                            Math.min(questions.length - 1, prev + 1)
                                        )
                                    }
                                >
                                    Next
                                </Button>
                            ) : (
                                <Button variant="contained" onClick={requestSubmit}>
                                    Submit Test
                                </Button>
                            )}
                        </Stack>
                    </Box>
                )}

                {result && (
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
                                    onClick={retakeQuiz}
                                    sx={{
                                        borderColor: "#27272a",
                                        color: "#fafafa",
                                        "&:hover": {
                                            borderColor: "#3f3f46",
                                            bgcolor: "transparent",
                                        },
                                    }}
                                >
                                    Retake Quiz
                                </Button>
                                <Button variant="contained" onClick={resetSession}>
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
                                <Typography sx={{ fontSize: 15, fontWeight: 600 }}>
                                    AI Feedback
                                </Typography>
                                <Button
                                    size="small"
                                    onClick={copyFeedback}
                                    sx={{
                                        minWidth: 0,
                                        fontSize: 12,
                                        color: copied ? "#34d399" : "#a1a1aa",
                                        "&:hover": {
                                            color: "#fafafa",
                                            bgcolor: "transparent",
                                        },
                                    }}
                                >
                                    {copied ? "Copied" : "Copy"}
                                </Button>
                            </Stack>
                            {renderFeedback(feedbackText)}
                        </Box>

                        <Box sx={{ mt: 3 }}>
                            <Typography sx={{ fontSize: 15, fontWeight: 600, mb: 1.5 }}>
                                Review
                            </Typography>
                            <Stack spacing={1.5}>
                                {questions.map((question, index) => {
                                    const answer = answers[index];
                                    const status = reviewStatus(question, answer);
                                    return (
                                        <Box key={index} sx={{ ...panelSx, p: 2 }}>
                                            <Stack
                                                direction="row"
                                                justifyContent="space-between"
                                                alignItems="flex-start"
                                                spacing={2}
                                            >
                                                <Typography
                                                    sx={{
                                                        fontSize: 14,
                                                        color: "#fafafa",
                                                        lineHeight: 1.5,
                                                    }}
                                                >
                                                    {index + 1}. {question.question}
                                                </Typography>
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
                                            <Stack spacing={0.5} sx={{ mt: 1.5 }}>
                                                <Typography sx={{ fontSize: 13, color: "#a1a1aa" }}>
                                                    Your answer:{" "}
                                                    <Box
                                                        component="span"
                                                        sx={{ color: "#fafafa" }}
                                                    >
                                                        {answer === -1
                                                            ? "Skipped"
                                                            : question.options[answer]}
                                                    </Box>
                                                </Typography>
                                                <Typography sx={{ fontSize: 13, color: "#a1a1aa" }}>
                                                    Correct answer:{" "}
                                                    <Box
                                                        component="span"
                                                        sx={{ color: "#fafafa" }}
                                                    >
                                                        {
                                                            question.options[
                                                                question.correctOptionIndex
                                                            ]
                                                        }
                                                    </Box>
                                                </Typography>
                                            </Stack>
                                        </Box>
                                    );
                                })}
                            </Stack>
                        </Box>
                    </Box>
                )}
            </Container>
        </Box>
    );
}

export default DashboardPage;
