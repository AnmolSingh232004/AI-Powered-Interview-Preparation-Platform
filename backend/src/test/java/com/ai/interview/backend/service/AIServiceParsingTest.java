package com.ai.interview.backend.service;

import com.ai.interview.backend.DTO.McqQuestionDto;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AIServiceParsingTest {

    private static final String VALID_MCQ_JSON = """
            [
              {
                "question": "What is JVM?",
                "options": ["A", "B", "C", "D"],
                "correctOptionIndex": 2
              }
            ]
            """;

    @Mock
    private RestTemplate restTemplate;

    private AIService aiService;

    private static final String API_URL = "http://test.local/ai";

    @BeforeEach
    void setUp() {
        aiService = new AIService(restTemplate);
        ReflectionTestUtils.setField(aiService, "apiUrl", API_URL);
        ReflectionTestUtils.setField(aiService, "apiKey", "test-key");
    }

    @SuppressWarnings({"unchecked", "rawtypes"})
    private void stubAiResponse(String content) {
        Map<String, Object> message = Map.of("content", content);
        Map<String, Object> choice = Map.of("message", message);
        Map<String, Object> body = Map.of("choices", List.of(choice));
        ResponseEntity<Map> response = new ResponseEntity<>(body, HttpStatus.OK);

        when(restTemplate.postForEntity(eq(API_URL), any(), eq(Map.class)))
                .thenReturn((ResponseEntity) response);
    }

    @Test
    void parsesValidMcqJson() {
        stubAiResponse(VALID_MCQ_JSON);

        List<McqQuestionDto> questions =
                aiService.generateMcqQuestionsFromAI(
                        "Java Backend", "Beginner", 1, List.of("JVM")
                );

        assertEquals(1, questions.size());
        assertEquals("What is JVM?", questions.get(0).getQuestion());
        assertEquals(2, questions.get(0).getCorrectOptionIndex());
        assertEquals(4, questions.get(0).getOptions().size());
    }

    @Test
    void parsesMarkdownFencedMcqJson() {
        stubAiResponse("```json\n" + VALID_MCQ_JSON + "\n```");

        List<McqQuestionDto> questions =
                aiService.generateMcqQuestionsFromAI(
                        "Java Backend", "Beginner", 1, List.of("JVM")
                );

        assertEquals(1, questions.size());
        assertEquals("What is JVM?", questions.get(0).getQuestion());
    }

    @Test
    void cleanJsonStripsFencesAndHandlesNull() {
        String expected = VALID_MCQ_JSON.trim();

        assertEquals("", aiService.cleanJson(null));
        assertEquals(expected, aiService.cleanJson(VALID_MCQ_JSON));
        assertEquals(expected, aiService.cleanJson("```json\n" + VALID_MCQ_JSON + "\n```"));
        assertEquals(expected, aiService.cleanJson("```\n" + VALID_MCQ_JSON + "\n```"));
        assertEquals(expected, aiService.cleanJson("  ```JSON\n" + VALID_MCQ_JSON + "\n```  "));
    }

    @Test
    void parsesMarkdownFencedTopicList() {
        stubAiResponse("```json\n[\"JVM\", \"Collections\"]\n```");

        List<String> topics = aiService.generateTopicsForRole("Java Backend");

        assertEquals(List.of("JVM", "Collections"), topics);
    }

    @Test
    void wrongOptionCountThrowsException() {
        String json = """
                [
                  {
                    "question": "Bad options",
                    "options": ["A", "B", "C"],
                    "correctOptionIndex": 0
                  }
                ]
                """;
        stubAiResponse(json);

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> aiService.generateMcqQuestionsFromAI(
                        "Java Backend", "Beginner", 1, List.of("JVM")
                )
        );

        assertTrue(ex.getMessage().contains("Invalid AI MCQ JSON"));
    }

    @Test
    void outOfRangeCorrectOptionIndexThrowsException() {
        String json = """
                [
                  {
                    "question": "Bad index",
                    "options": ["A", "B", "C", "D"],
                    "correctOptionIndex": 4
                  }
                ]
                """;
        stubAiResponse(json);

        IllegalStateException ex = assertThrows(
                IllegalStateException.class,
                () -> aiService.generateMcqQuestionsFromAI(
                        "Java Backend", "Beginner", 1, List.of("JVM")
                )
        );

        assertTrue(ex.getMessage().contains("Invalid AI MCQ JSON"));
    }
}
