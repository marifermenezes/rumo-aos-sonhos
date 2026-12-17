package com.rumoaossonhos.api.adapter.in.web;

import com.rumoaossonhos.api.config.SecurityConfig;
import com.rumoaossonhos.api.domain.exception.InvalidSimulationException;
import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.ExchangeQuote;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationResult;
import com.rumoaossonhos.api.domain.service.SavingsSimulatorService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SavingsSimulationController.class)
@Import({GlobalExceptionHandler.class, SecurityConfig.class})
class SavingsSimulationControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private SavingsSimulatorService simulatorService;

    @Test
    @DisplayName("POST /api/v1/simulations/savings deve retornar 200 OK com o resultado")
    void shouldReturn200WithSimulationResult() throws Exception {
        SavingsSimulationResult fake = new SavingsSimulationResult(
                12,
                LocalDate.of(2027, 12, 16),
                new BigDecimal("15000.00"),
                new BigDecimal("14000.00"),
                new BigDecimal("1000.00"),
                new BigDecimal("2500.00"),
                new BigDecimal("500.00"),
                new BigDecimal("166.67"),
                new ExchangeQuote(CurrencyCode.EUR, new BigDecimal("6.0000"), "LIVE", Instant.now()),
                List.of()
        );
        when(simulatorService.simulate(any())).thenReturn(fake);

        mockMvc.perform(post("/api/v1/simulations/savings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "targetAmountBrl": 15000,
                                  "currentSavedBrl": 3000,
                                  "monthlyContributionBrl": 1000,
                                  "annualRatePercent": 10,
                                  "targetCurrency": "EUR"
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.monthsToGoal").value(12))
                .andExpect(jsonPath("$.quote.currency").value("EUR"));
    }

    @Test
    @DisplayName("Deve retornar 400 ProblemDetail quando o payload for inválido")
    void shouldReturn400ProblemDetailOnValidationError() throws Exception {
        mockMvc.perform(post("/api/v1/simulations/savings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "targetAmountBrl": -100,
                                  "currentSavedBrl": 0,
                                  "monthlyContributionBrl": 500,
                                  "annualRatePercent": 10
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Erro de validação"))
                .andExpect(jsonPath("$.fields.targetAmountBrl").exists());
    }

    @Test
    @DisplayName("Deve retornar 422 ProblemDetail para regra de domínio violada")
    void shouldReturn422OnDomainError() throws Exception {
        when(simulatorService.simulate(any())).thenThrow(new InvalidSimulationException("Meta impossível"));

        mockMvc.perform(post("/api/v1/simulations/savings")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "targetAmountBrl": 10000,
                                  "currentSavedBrl": 0,
                                  "monthlyContributionBrl": 0,
                                  "annualRatePercent": 0
                                }
                                """))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.title").value("Simulação inválida"))
                .andExpect(jsonPath("$.detail").value("Meta impossível"));
    }
}
