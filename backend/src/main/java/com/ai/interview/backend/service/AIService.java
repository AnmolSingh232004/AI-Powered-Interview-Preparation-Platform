package com.ai.interview.backend.service;

import com.ai.interview.backend.DTO.McqQuestionDto;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AIService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${ai.api.url}")
    private String apiUrl;

    @Value("${ai.api.key}")
    private String apiKey;

    @Value("${ai.model:openai/gpt-oss-120b}")
    private String model = "openai/gpt-oss-120b";

    public List<McqQuestionDto> generateMcqQuestionsFromAI(
            String role,
            String difficulty,
            int count,
            List<String> topics
    ) {
        String prompt = buildMcqPrompt(role, difficulty, count, topics);
        String rawResponse = callAI(prompt);
        return parseAndValidateMcqs(rawResponse);
    }

    public List<String> generateTopicsForRole(String role) {
        String rawResponse = callAI(buildTopicsPrompt(role));
        try {
            return objectMapper.readValue(
                    cleanJson(rawResponse),
                    new TypeReference<List<String>>() {}
            );
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Invalid topic list returned by AI:\n" + rawResponse,
                    e
            );
        }
    }

    public String generateFeedbackFromAI(
            String role,
            String difficulty,
            List<McqQuestionDto> questions,
            List<Integer> userAnswers,
            int score,
            int totalQuestions
    ) {
        String prompt = buildFeedbackPrompt(
                role,
                difficulty,
                questions,
                userAnswers,
                score,
                totalQuestions
        );
        return callAI(prompt);
    }

    private String callAI(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.setBearerAuth(apiKey);

        Map<String, Object> requestBody = Map.of(
                "model", model,
                "messages", List.of(
                        Map.of("role", "user", "content", prompt)
                )
        );

        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        ResponseEntity<Map> response;
        try {
            response = restTemplate.postForEntity(apiUrl, entity, Map.class);
        } catch (RestClientException ex) {
            throw new IllegalStateException(
                    "AI service request failed: " + ex.getMessage(),
                    ex
            );
        }

        if (response.getBody() == null) {
            throw new IllegalStateException("AI service returned an empty response");
        }

        List<?> choices = (List<?>) response.getBody().get("choices");
        if (choices == null || choices.isEmpty()) {
            throw new IllegalStateException("AI service returned an empty response");
        }

        Map<String, Object> choice = (Map<String, Object>) choices.get(0);
        Map<String, Object> message = (Map<String, Object>) choice.get("message");
        return message.get("content").toString();
    }

    String cleanJson(String raw) {
        if (raw == null) {
            return "";
        }

        String cleaned = raw.trim();

        if (cleaned.regionMatches(true, 0, "```json", 0, 7)) {
            cleaned = cleaned.substring(7);
        } else if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(3);
        }

        if (cleaned.endsWith("```")) {
            cleaned = cleaned.substring(0, cleaned.length() - 3);
        }

        return cleaned.trim();
    }

    private List<McqQuestionDto> parseAndValidateMcqs(String rawJson) {
        try {
            String json = cleanJson(rawJson);

            List<McqQuestionDto> questions = objectMapper.readValue(
                    json,
                    new TypeReference<List<McqQuestionDto>>() {}
            );

            for (McqQuestionDto question : questions) {
                if (question.getOptions() == null || question.getOptions().size() != 4) {
                    throw new IllegalStateException("Each question must have exactly 4 options");
                }
                if (question.getCorrectOptionIndex() < 0 || question.getCorrectOptionIndex() > 3) {
                    throw new IllegalStateException("Correct option index must be 0-3");
                }
            }

            return questions;
        } catch (Exception e) {
            throw new IllegalStateException(
                    "Invalid AI MCQ JSON:\n" + rawJson,
                    e
            );
        }
    }

    private String buildMcqPrompt(
            String role,
            String difficulty,
            int count,
            List<String> topics
    ) {
        return String.format("""
        You are a senior technical interviewer.

        ROLE: %s
        DIFFICULTY: %s
        TOPICS: %s

        TASK:
        Generate exactly %d multiple-choice interview questions.

        RULES:
        - Return ONLY valid JSON
        - No markdown, no commentary
        - EXACTLY 4 options per question
        - correctOptionIndex must be 0–3

        FORMAT:
        [
          {
            "question": "Question text",
            "options": ["A","B","C","D"],
            "correctOptionIndex": 0
          }
        ]
        """,
                role,
                difficulty,
                String.join(", ", topics),
                count
        );
    }

    private String buildTopicsPrompt(String role) {
        return String.format("""
        You are a senior technical interviewer.

        TASK:
        Generate a concise list of 5–7 core technical topics
        that should be evaluated for a %s role.

        RULES:
        - Return ONLY valid JSON
        - No explanations
        - No markdown

        FORMAT:
        ["Topic 1", "Topic 2", "Topic 3"]
        """, role);
    }

    private String buildFeedbackPrompt(
            String role,
            String difficulty,
            List<McqQuestionDto> questions,
            List<Integer> userAnswers,
            int score,
            int totalQuestions
    ) {
        StringBuilder prompt = new StringBuilder();

        prompt.append("""
        You are a senior technical interview coach.

        CONTEXT:
        Role: %s
        Difficulty: %s
        Score: %d / %d

        User answers are index-based (0–3).
        -1 means skipped.

        QUESTIONS & ANSWERS:
        """.formatted(role, difficulty, score, totalQuestions));

        for (int i = 0; i < questions.size(); i++) {
            prompt.append("""
            Q%d: %s
            User Answer Index: %d

            """.formatted(
                    i + 1,
                    questions.get(i).getQuestion(),
                    userAnswers.get(i)
            ));
        }

        prompt.append("""
        TASK:
        Provide structured interview feedback.

        RULES:
        - No correct answers
        - No AI mention
        - Max 250 words
        - Clear headings & bullet points

        FORMAT:

        ## Overall Performance
        ## Strengths
        ## Areas to Improve
        ## Skipped Questions
        ## Actionable Suggestions
        """);

        return prompt.toString();
    }
}
