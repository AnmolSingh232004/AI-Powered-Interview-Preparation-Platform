package com.ai.interview.backend.service;

import com.ai.interview.backend.DTO.McqEvaluationRequest;
import com.ai.interview.backend.DTO.McqQuestionDto;
import com.ai.interview.backend.DTO.ScoreEvaluationDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ResultCalculationServiceTest {

    @Mock
    private AIService aiService;

    @InjectMocks
    private ResultCalculationService resultCalculationService;

    private List<McqQuestionDto> questions;

    @BeforeEach
    void setUp() {
        questions = List.of(
                question("Question 1", 1),
                question("Question 2", 2),
                question("Question 3", 0)
        );
    }

    private McqQuestionDto question(String text, int correctOptionIndex) {
        return new McqQuestionDto(
                text,
                List.of("A", "B", "C", "D"),
                correctOptionIndex
        );
    }

    private void stubFeedback() {
        when(aiService.generateFeedbackFromAI(
                anyString(),
                anyString(),
                anyList(),
                anyList(),
                anyInt(),
                anyInt()
        )).thenReturn("mock feedback");
    }

    @Test
    void allCorrectAnswersProduceFullScore() {
        stubFeedback();

        McqEvaluationRequest request = new McqEvaluationRequest(
                "Java Backend",
                "Intermediate",
                questions,
                List.of(1, 2, 0)
        );

        ScoreEvaluationDto result = resultCalculationService.evaluate(request);

        assertEquals(3, result.getTotalQuestions());
        assertEquals(3, result.getCorrectAnswers());
        assertEquals(100.0, result.getScorePercentage(), 0.001);
        assertEquals("mock feedback", result.getAiFeedback());
    }

    @Test
    void allWrongAnswersProduceZeroScore() {
        stubFeedback();

        McqEvaluationRequest request = new McqEvaluationRequest(
                "Java Backend",
                "Intermediate",
                questions,
                List.of(0, 0, 1)
        );

        ScoreEvaluationDto result = resultCalculationService.evaluate(request);

        assertEquals(3, result.getTotalQuestions());
        assertEquals(0, result.getCorrectAnswers());
        assertEquals(0.0, result.getScorePercentage(), 0.001);
    }

    @Test
    void skippedAnswersDoNotCountAsCorrect() {
        stubFeedback();

        McqEvaluationRequest request = new McqEvaluationRequest(
                "Java Backend",
                "Intermediate",
                questions,
                List.of(-1, -1, -1)
        );

        ScoreEvaluationDto result = resultCalculationService.evaluate(request);

        assertEquals(3, result.getTotalQuestions());
        assertEquals(0, result.getCorrectAnswers());
        assertEquals(0.0, result.getScorePercentage(), 0.001);
    }

    @Test
    void mismatchedQuestionAndAnswerSizesThrowException() {
        McqEvaluationRequest request = new McqEvaluationRequest(
                "Java Backend",
                "Intermediate",
                questions,
                List.of(1, 2)
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> resultCalculationService.evaluate(request)
        );

        verify(aiService, never()).generateFeedbackFromAI(
                anyString(),
                anyString(),
                anyList(),
                anyList(),
                anyInt(),
                anyInt()
        );
    }
}
