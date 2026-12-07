package com.ai.interview.backend.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI interviewOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("AI Interview Preparation Platform API")
                        .version("v1"));
    }
}
