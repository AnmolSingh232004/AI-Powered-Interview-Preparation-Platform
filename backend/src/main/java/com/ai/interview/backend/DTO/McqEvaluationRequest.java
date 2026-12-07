package com.ai.interview.backend.DTO;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class McqEvaluationRequest {
    @NotBlank(message = "Role is required")
    private String role;

    @NotBlank(message = "Difficulty is required")
    private String difficulty;

    @NotEmpty(message = "Questions are required")
    private List<McqQuestionDto> questions;

    @NotEmpty(message = "Answers are required")
    private List<Integer> answers;
}
