import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Container, Typography } from "@mui/material";
import { apiRequest } from "../api";
import AppHeader from "../components/AppHeader";
import QuizResult from "../components/QuizResult";
import QuizSession from "../components/QuizSession";
import RecentSessions from "../components/RecentSessions";
import SessionSetup from "../components/SessionSetup";
import { CUSTOM_TOPIC, DIFFICULTIES, ROLE_GROUPS } from "../constants/topics";

const HISTORY_KEY = "interviewai_history";
const ACTIVE_SESSION_KEY = "interviewai_active_session";
const KNOWN_TOPICS = ROLE_GROUPS.flatMap((group) => group.topics);

const loadHistory = () => {
    try {
        const parsed = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

const loadActiveSession = () => {
    try {
        const parsed = JSON.parse(
            sessionStorage.getItem(ACTIVE_SESSION_KEY) || "null"
        );
        if (!parsed || !Array.isArray(parsed.questions) || parsed.questions.length === 0) {
            return null;
        }
        const { questions } = parsed;
        return {
            questions,
            answers: questions.map((_, index) => parsed.answers?.[index] ?? -1),
            flagged: questions.map((_, index) => Boolean(parsed.flagged?.[index])),
            currentQuestionIndex: Math.min(
                Math.max(Math.floor(Number(parsed.currentQuestionIndex)) || 0, 0),
                questions.length - 1
            ),
            activeRole:
                typeof parsed.activeRole === "string" && parsed.activeRole.trim()
                    ? parsed.activeRole
                    : ROLE_GROUPS[0].topics[0],
            difficulty: DIFFICULTIES.includes(parsed.difficulty)
                ? parsed.difficulty
                : "Intermediate",
            timedMode: Boolean(parsed.timedMode),
        };
    } catch {
        return null;
    }
};

const clearActiveSession = () => sessionStorage.removeItem(ACTIVE_SESSION_KEY);

function DashboardPage({ setIsLoggedIn }) {
    const [initialSession] = useState(loadActiveSession);

    const [role, setRole] = useState(() => {
        if (!initialSession) return ROLE_GROUPS[0].topics[0];
        return KNOWN_TOPICS.includes(initialSession.activeRole)
            ? initialSession.activeRole
            : CUSTOM_TOPIC;
    });
    const [customTopic, setCustomTopic] = useState(() =>
        initialSession && !KNOWN_TOPICS.includes(initialSession.activeRole)
            ? initialSession.activeRole
            : ""
    );
    const [difficulty, setDifficulty] = useState(
        initialSession?.difficulty ?? "Intermediate"
    );
    const [timedMode, setTimedMode] = useState(initialSession?.timedMode ?? false);
    const [count, setCount] = useState(5);

    const [questions, setQuestions] = useState(initialSession?.questions ?? []);
    const [answers, setAnswers] = useState(initialSession?.answers ?? []);
    const [flagged, setFlagged] = useState(initialSession?.flagged ?? []);
    const [currentIndex, setCurrentIndex] = useState(
        initialSession?.currentQuestionIndex ?? 0
    );

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [elapsed, setElapsed] = useState(0);
    const [history, setHistory] = useState(loadHistory);

    const elapsedRef = useRef(0);
    const navigate = useNavigate();

    const isCustom = role === CUSTOM_TOPIC;
    const activeRole = isCustom ? customTopic.trim() : role;
    const quizActive = questions.length > 0 && !result;

    const handleRoleChange = (value) => {
        setRole(value);
        setCustomTopic("");
    };

    const handleAuthFailure = useCallback(() => {
        localStorage.removeItem("token");
        clearActiveSession();
        setIsLoggedIn(false);
        navigate("/login");
    }, [navigate, setIsLoggedIn]);

    const generateQuestions = async () => {
        setLoading(true);
        setResult(null);
        setError("");
        setElapsed(0);

        try {
            const data = await apiRequest("/api/interview/questions", {
                method: "POST",
                token: localStorage.getItem("token"),
                onAuthFailure: handleAuthFailure,
                body: { role: activeRole, difficulty, count },
            });
            setQuestions(data);
            setAnswers(new Array(data.length).fill(-1));
            setFlagged(new Array(data.length).fill(false));
            setCurrentIndex(0);
        } catch (err) {
            if (err.message !== "Session expired") setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const submitTest = useCallback(async () => {
        setError("");
        try {
            const data = await apiRequest("/api/interview/submit", {
                method: "POST",
                token: localStorage.getItem("token"),
                onAuthFailure: handleAuthFailure,
                body: { role: activeRole, difficulty, questions, answers },
            });
            const entry = {
                id: Date.now(),
                role: activeRole,
                difficulty,
                score: data.score ?? data.correctAnswers,
                total: data.totalQuestions,
                elapsedSeconds: elapsedRef.current,
                date: new Date().toLocaleDateString(),
            };
            setHistory((prev) => {
                const next = [entry, ...prev].slice(0, 10);
                localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
                return next;
            });
            clearActiveSession();
            setResult(data);
        } catch (err) {
            if (err.message !== "Session expired") setError(err.message);
        }
    }, [activeRole, difficulty, questions, answers, handleAuthFailure]);

    const selectOption = (optionIndex) =>
        setAnswers((prev) =>
            prev.map((value, index) => (index === currentIndex ? optionIndex : value))
        );

    const toggleFlag = (index) =>
        setFlagged((prev) =>
            prev.map((value, position) => (position === index ? !value : value))
        );

    const retakeQuiz = () => {
        setAnswers(new Array(questions.length).fill(-1));
        setFlagged(new Array(questions.length).fill(false));
        setCurrentIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
    };

    const retryMissed = (missedQuestions) => {
        setQuestions(missedQuestions);
        setAnswers(new Array(missedQuestions.length).fill(-1));
        setFlagged(new Array(missedQuestions.length).fill(false));
        setCurrentIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
    };

    const resetSession = () => {
        clearActiveSession();
        setQuestions([]);
        setAnswers([]);
        setFlagged([]);
        setCurrentIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
    };

    const clearHistory = () => {
        localStorage.removeItem(HISTORY_KEY);
        setHistory([]);
    };

    useEffect(() => {
        elapsedRef.current = elapsed;
    }, [elapsed]);

    useEffect(() => {
        if (questions.length === 0 || result) return undefined;
        const intervalId = setInterval(() => setElapsed((prev) => prev + 1), 1000);
        return () => clearInterval(intervalId);
    }, [questions.length, result]);

    useEffect(() => {
        if (questions.length === 0 || result) return;
        sessionStorage.setItem(
            ACTIVE_SESSION_KEY,
            JSON.stringify({
                questions,
                answers,
                flagged,
                currentQuestionIndex: currentIndex,
                activeRole,
                difficulty,
                timedMode,
            })
        );
    }, [questions, answers, flagged, currentIndex, activeRole, difficulty, timedMode, result]);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
            <AppHeader onLogout={handleAuthFailure} />

            <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
                {!quizActive && !result && (
                    <>
                        <SessionSetup
                            role={role}
                            onRoleChange={handleRoleChange}
                            isCustom={isCustom}
                            customTopic={customTopic}
                            onCustomTopicChange={setCustomTopic}
                            difficulty={difficulty}
                            onDifficultyChange={setDifficulty}
                            count={count}
                            onCountChange={setCount}
                            timedMode={timedMode}
                            onTimedModeChange={setTimedMode}
                            loading={loading}
                            canStart={Boolean(activeRole)}
                            onStart={generateQuestions}
                            error={error}
                        />
                        {loading && (
                            <Typography sx={{ mt: 2, fontSize: 13, color: "#71717a" }}>
                                Generating {activeRole} ({difficulty}) questions...
                            </Typography>
                        )}
                        <RecentSessions sessions={history} onClear={clearHistory} />
                    </>
                )}

                {quizActive && (
                    <QuizSession
                        questions={questions}
                        answers={answers}
                        flagged={flagged}
                        currentIndex={currentIndex}
                        elapsed={elapsed}
                        timedMode={timedMode}
                        error={error}
                        onSelectOption={selectOption}
                        onNavigate={setCurrentIndex}
                        onToggleFlag={toggleFlag}
                        onSubmit={submitTest}
                    />
                )}

                {result && (
                    <QuizResult
                        result={result}
                        questions={questions}
                        answers={answers}
                        flagged={flagged}
                        elapsed={elapsed}
                        role={activeRole}
                        difficulty={difficulty}
                        onRetake={retakeQuiz}
                        onRetryMissed={retryMissed}
                        onNewSession={resetSession}
                    />
                )}
            </Container>
        </Box>
    );
}

export default DashboardPage;
