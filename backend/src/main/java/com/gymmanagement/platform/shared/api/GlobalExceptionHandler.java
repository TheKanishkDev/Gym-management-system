package com.gymmanagement.platform.shared.api;

import java.net.URI;
import java.util.List;

import com.gymmanagement.platform.identity.domain.AuthException;
import com.gymmanagement.platform.shared.web.RequestCorrelationFilter;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.MDC;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(AuthException.class)
    ResponseEntity<ProblemDetail> handleAuthenticationFailure(AuthException exception, HttpServletRequest request) {
        ProblemDetail problem = problem(exception.status(), exception.status().getReasonPhrase(),
                exception.getMessage(), exception.code(), request);
        ResponseEntity.BodyBuilder response = ResponseEntity.status(exception.status());
        if (exception.status() == HttpStatus.TOO_MANY_REQUESTS) {
            response.header("Retry-After", Long.toString(exception.retryAfterSeconds()));
        }
        return response.body(problem);
    }

    @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
    ResponseEntity<ProblemDetail> handleAccessDenied(
            org.springframework.security.access.AccessDeniedException exception,
            HttpServletRequest request) {
        ProblemDetail problem = problem(HttpStatus.FORBIDDEN, "Access denied",
                "You do not have access to this resource.", "ACCESS_DENIED", request);
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(problem);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ProblemDetail> handleBodyValidation(
            MethodArgumentNotValidException exception,
            HttpServletRequest request) {
        List<FieldErrorDetail> fieldErrors = exception.getBindingResult().getFieldErrors().stream()
                .map(this::toFieldErrorDetail)
                .toList();
        ProblemDetail problem = problem(
                HttpStatus.BAD_REQUEST,
                "Validation failed",
                "One or more fields are invalid.",
                "VALIDATION_ERROR",
                request);
        problem.setProperty("fieldErrors", fieldErrors);
        return ResponseEntity.badRequest().body(problem);
    }

    @ExceptionHandler(HandlerMethodValidationException.class)
    ResponseEntity<ProblemDetail> handleMethodValidation(
            HandlerMethodValidationException exception,
            HttpServletRequest request) {
        ProblemDetail problem = problem(
                HttpStatus.BAD_REQUEST,
                "Validation failed",
                "One or more request values are invalid.",
                "VALIDATION_ERROR",
                request);
        problem.setProperty("fieldErrors", List.of());
        return ResponseEntity.badRequest().body(problem);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ProblemDetail> handleMalformedRequest(
            HttpMessageNotReadableException exception,
            HttpServletRequest request) {
        ProblemDetail problem = problem(
                HttpStatus.BAD_REQUEST,
                "Malformed request",
                "The request body could not be read.",
                "MALFORMED_REQUEST",
                request);
        return ResponseEntity.badRequest().body(problem);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ProblemDetail> handleUnexpectedFailure(
            Exception exception,
            HttpServletRequest request) {
        String requestId = MDC.get(RequestCorrelationFilter.MDC_KEY);
        org.slf4j.LoggerFactory.getLogger(GlobalExceptionHandler.class)
                .error("Unhandled request failure; traceId={} exceptionType={}",
                        requestId,
                        exception.getClass().getName());
        ProblemDetail problem = problem(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal server error",
                "The request could not be completed.",
                "INTERNAL_ERROR",
                request);
        return ResponseEntity.internalServerError().body(problem);
    }

    private FieldErrorDetail toFieldErrorDetail(FieldError error) {
        String code = error.getCode() == null ? "INVALID_VALUE" : error.getCode().toUpperCase();
        String message = error.getDefaultMessage() == null ? "Invalid value." : error.getDefaultMessage();
        return new FieldErrorDetail(error.getField(), code, message);
    }

    private ProblemDetail problem(
            HttpStatus status,
            String title,
            String detail,
            String code,
            HttpServletRequest request) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
        problem.setType(URI.create("about:blank"));
        problem.setTitle(title);
        problem.setInstance(URI.create(request.getRequestURI()));
        problem.setProperty("code", code);
        problem.setProperty("traceId", MDC.get(RequestCorrelationFilter.MDC_KEY));
        return problem;
    }
}
