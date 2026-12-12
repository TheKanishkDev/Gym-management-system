package com.gymmanagement.platform.shared.configuration;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration(proxyBeanMethods = false)
@io.swagger.v3.oas.annotations.security.SecurityScheme(
        name = "bearerAuth",
        type = io.swagger.v3.oas.annotations.enums.SecuritySchemeType.HTTP,
        scheme = "bearer",
        bearerFormat = "JWT")
public class OpenApiConfiguration {

    @Bean
    OpenAPI gymManagementOpenApi() {
        return new OpenAPI().info(new Info()
                .title("Gym Management & Automation Platform API")
                .version("v1")
                .description("Versioned platform API, including gym-scoped authentication and authorization."));
    }
}
