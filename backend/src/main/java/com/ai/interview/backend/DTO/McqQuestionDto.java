package com.ai.interview.backend.DTO;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class McqQuestionDto {

    private String question;

    private List<String> options;

    private int correctOptionIndex;
}
