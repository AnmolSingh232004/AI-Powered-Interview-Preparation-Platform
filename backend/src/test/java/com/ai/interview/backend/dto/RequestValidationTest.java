package com.ai.interview.backend.dto;

import com.ai.interview.backend.DTO.GenerateQuestionsRequest;
import com.ai.interview.backend.DTO.RegisterRequest;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class RequestValidationTest {

    private static ValidatorFactory validatorFactory;
    private static Validator validator;

    @BeforeAll
    static void setUp() {
        validatorFactory = Validation.buildDefaultValidatorFactory();
        validator = validatorFactory.getValidator();
    }

    @AfterAll
    static void tearDown() {
        validatorFactory.close();
    }

    private Set<String> violatedFields(Set<? extends ConstraintViolation<?>> violations) {
        return violations.stream()
                .map(v -> v.getPropertyPath().toString())
                .collect(Collectors.toSet());
    }

    @Test
    void invalidRegisterRequestProducesViolations() {
        RegisterRequest request = new RegisterRequest("not-an-email", "123");

        Set<ConstraintViolation<RegisterRequest>> violations =
                validator.validate(request);
        Set<String> fields = violatedFields(violations);

        assertFalse(violations.isEmpty());
        assertTrue(fields.contains("email"));
        assertTrue(fields.contains("password"));
    }

    @Test
    void validRegisterRequestHasNoViolations() {
        RegisterRequest request = new RegisterRequest("user@example.com", "secret123");

        assertTrue(validator.validate(request).isEmpty());
    }

    @Test
    void invalidGenerateQuestionsRequestProducesViolations() {
        GenerateQuestionsRequest request = new GenerateQuestionsRequest("", null, 0);

        Set<ConstraintViolation<GenerateQuestionsRequest>> violations =
                validator.validate(request);
        Set<String> fields = violatedFields(violations);

        assertFalse(violations.isEmpty());
        assertTrue(fields.contains("role"));
        assertTrue(fields.contains("difficulty"));
        assertTrue(fields.contains("count"));
    }

    @Test
    void countAboveMaximumProducesViolation() {
        GenerateQuestionsRequest request =
                new GenerateQuestionsRequest("Java Backend", "Beginner", 21);

        Set<ConstraintViolation<GenerateQuestionsRequest>> violations =
                validator.validate(request);

        assertFalse(violations.isEmpty());
        assertTrue(violatedFields(violations).contains("count"));
    }
}
