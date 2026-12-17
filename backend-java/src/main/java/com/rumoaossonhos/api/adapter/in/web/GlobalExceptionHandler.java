package com.rumoaossonhos.api.adapter.in.web;

import com.rumoaossonhos.api.domain.exception.InvalidSimulationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.net.URI;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Tratamento global de erros no padrão RFC 7807 (ProblemDetail).
 * Nunca expõe stack trace para o cliente.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(
                HttpStatus.BAD_REQUEST,
                "Um ou mais campos informados são inválidos."
        );
        pd.setTitle("Erro de validação");
        pd.setType(URI.create("https://rumo-aos-sonhos/errors/validation"));

        Map<String, String> fields = new LinkedHashMap<>();
        for (FieldError err : ex.getBindingResult().getFieldErrors()) {
            fields.put(err.getField(), err.getDefaultMessage());
        }
        pd.setProperty("fields", fields);
        return pd;
    }

    @ExceptionHandler(InvalidSimulationException.class)
    public ProblemDetail handleDomainError(InvalidSimulationException ex) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
        pd.setTitle("Simulação inválida");
        pd.setType(URI.create("https://rumo-aos-sonhos/errors/invalid-simulation"));
        return pd;
    }
}
