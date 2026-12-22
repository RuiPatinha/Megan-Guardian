package com.m3gan.guardian.controllers;

import com.m3gan.guardian.dtos.ErrorDto;
import com.m3gan.guardian.exceptions.ApiException;
import com.m3gan.guardian.exceptions.TooManyAttemptsException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.MessageSourceResolvable;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.util.List;
import java.util.stream.Collectors;

/** Gives every error the same format: { "status": 404, "message": "Child not found" }. */
@RestControllerAdvice
public class ErrorHandler extends ResponseEntityExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(ErrorHandler.class);

    @ExceptionHandler
    public ResponseEntity<ErrorDto> handle(ApiException e) {
        HttpHeaders headers = new HttpHeaders();

        if (e instanceof TooManyAttemptsException tooMany) {
            headers.set(HttpHeaders.RETRY_AFTER, String.valueOf(tooMany.getSecondsToWait()));
        }
        return new ResponseEntity<>(new ErrorDto(e.getStatus().value(), e.getMessage()), headers, e.getStatus());
    }

    // The details stay in the log, because they can show how the application works inside
    @ExceptionHandler
    public ResponseEntity<ErrorDto> handleUnexpected(Exception e) {
        LOG.error("Unexpected error", e);
        return new ResponseEntity<>(new ErrorDto(500, "Something went wrong on the server"),
                HttpStatus.INTERNAL_SERVER_ERROR);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(e, join(e.getAllErrors()), headers, status, request);
    }

    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(
            HandlerMethodValidationException e, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return handleExceptionInternal(e, join(e.getAllErrors()), headers, status, request);
    }

    // Every error found by Spring ends here
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception e, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        String message = body instanceof String text ? text : defaultMessage(status);
        return new ResponseEntity<>(new ErrorDto(status.value(), message), headers, status);
    }

    private String defaultMessage(HttpStatusCode status) {
        if (status.value() == 400) {
            return "The request is not valid";
        }
        HttpStatus known = HttpStatus.resolve(status.value());
        return known == null ? "The request failed" : known.getReasonPhrase();
    }

    private String join(List<? extends MessageSourceResolvable> errors) {
        return errors.stream()
                .map(MessageSourceResolvable::getDefaultMessage)
                .distinct()
                .sorted()
                .collect(Collectors.joining(". "));
    }
}
