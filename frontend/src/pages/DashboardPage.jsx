import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Container } from "@mui/material";
import { apiRequest } from "../api";
import AppHeader from "../components/AppHeader";
import QuizResult from "../components/QuizResult";
import QuizSession from "../components/QuizSession";
import SessionSetup from "../components/SessionSetup";
import { CUSTOM_TOPIC, ROLE_GROUPS } from "../constants/topics";

function DashboardPage({ setIsLoggedIn }) {
    const [role, setRole] = useState(ROLE_GROUPS[0].topics[0]);
    const [customTopic, setCustomTopic] = useState("");
    const [difficulty, setDifficulty] = useState("Intermediate");
    const [count, setCount] = useState(5);

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [flagged, setFlagged] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);

    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");
    const [elapsed, setElapsed] = useState(0);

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

    const resetSession = () => {
        setQuestions([]);
        setAnswers([]);
        setFlagged([]);
        setCurrentIndex(0);
        setResult(null);
        setError("");
        setElapsed(0);
    };

    useEffect(() => {
        if (questions.length === 0 || result) return undefined;
        const intervalId = setInterval(() => setElapsed((prev) => prev + 1), 1000);
        return () => clearInterval(intervalId);
    }, [questions.length, result]);

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "background.default" }}>
            <AppHeader onLogout={handleAuthFailure} />

            <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
                {!quizActive && !result && (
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
                        loading={loading}
                        canStart={Boolean(activeRole)}
                        onStart={generateQuestions}
                        error={error}
                    />
                )}

                {quizActive && (
                    <QuizSession
                        questions={questions}
                        answers={answers}
                        flagged={flagged}
                        currentIndex={currentIndex}
                        elapsed={elapsed}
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
                        onRetake={retakeQuiz}
                        onNewSession={resetSession}
                    />
                )}
            </Container>
        </Box>
    );
}

export default DashboardPage;
