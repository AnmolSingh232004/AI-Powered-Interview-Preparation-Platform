package com.ai.interview.backend.DTO;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GenerateQuestionsRequest {
    @NotBlank(message = "Role is required")
    private String role;

    @NotBlank(message = "Difficulty is required")
    private String difficulty;

    @Min(value = 1, message = "Question count must be at least 1")
    @Max(value = 20, message = "Question count must be at most 20")
    private int count;
}
