package com.ai.interview.backend.controller;

import com.ai.interview.backend.DTO.GenerateQuestionsRequest;
import com.ai.interview.backend.DTO.McqEvaluationRequest;
import com.ai.interview.backend.DTO.McqQuestionDto;
import com.ai.interview.backend.DTO.ScoreEvaluationDto;
import com.ai.interview.backend.service.InterviewService;
import com.ai.interview.backend.service.ResultCalculationService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173")
public class InterviewController {

    private final InterviewService interviewService;
    private final ResultCalculationService resultCalculationService;

    @PostMapping("/questions")
    public ResponseEntity<List<McqQuestionDto>> generateQuestions(
            @Valid @RequestBody GenerateQuestionsRequest request
    ) {
        return ResponseEntity.ok(interviewService.generateQuestions(request));
    }

    @PostMapping("/submit")
    public ResponseEntity<ScoreEvaluationDto> submitInterview(
            @Valid @RequestBody McqEvaluationRequest request
    ) {
        return ResponseEntity.ok(resultCalculationService.evaluate(request));
    }
}
