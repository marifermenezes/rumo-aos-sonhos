package com.rumoaossonhos.api.domain.service;

import com.rumoaossonhos.api.domain.exception.InvalidSimulationException;
import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.ExchangeQuote;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationCommand;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationResult;
import com.rumoaossonhos.api.domain.port.ExchangeRatePort;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SavingsSimulatorServiceTest {

    @Mock
    private ExchangeRatePort exchangeRatePort;

    private SavingsSimulatorService service;

    @BeforeEach
    void setUp() {
        Clock fixedClock = Clock.fixed(Instant.parse("2026-12-16T12:00:00Z"), ZoneOffset.UTC);
        service = new SavingsSimulatorService(exchangeRatePort, fixedClock);
    }

    @Test
    @DisplayName("Deve calcular prazo exato sem juros e converter para EUR")
    void shouldCalculateZeroInterestAndConvertToEur() {
        when(exchangeRatePort.getQuoteInBrl(CurrencyCode.EUR))
                .thenReturn(new ExchangeQuote(CurrencyCode.EUR, new BigDecimal("6.0000"), "LIVE", Instant.now()));

        SavingsSimulationCommand cmd = new SavingsSimulationCommand(
                new BigDecimal("12000.00"),
                new BigDecimal("2000.00"),
                new BigDecimal("1000.00"),
                BigDecimal.ZERO,
                CurrencyCode.EUR
        );

        SavingsSimulationResult res = service.simulate(cmd);

        assertThat(res.monthsToGoal()).isEqualTo(10);
        assertThat(res.estimatedGoalDate()).isEqualTo(LocalDate.of(2027, 10, 16));
        assertThat(res.projectedFinalBalanceBrl()).isEqualByComparingTo("12000.00");
        assertThat(res.totalInterestBrl()).isEqualByComparingTo("0.00");
        assertThat(res.targetInCurrency()).isEqualByComparingTo("2000.00");
        assertThat(res.quote().source()).isEqualTo("LIVE");
    }

    @Test
    @DisplayName("Deve reduzir prazo quando há juros compostos (ex.: 10% a.a.)")
    void shouldReduceMonthsWithCompoundInterest() {
        when(exchangeRatePort.getQuoteInBrl(CurrencyCode.BRL))
                .thenReturn(new ExchangeQuote(CurrencyCode.BRL, BigDecimal.ONE, "BASE", Instant.now()));

        SavingsSimulationCommand cmd = new SavingsSimulationCommand(
                new BigDecimal("50000.00"),
                new BigDecimal("5000.00"),
                new BigDecimal("1000.00"),
                new BigDecimal("10.00"),
                CurrencyCode.BRL
        );

        SavingsSimulationResult res = service.simulate(cmd);

        // Sem juros seriam 45 meses; com 10% a.a. compostos deve levar menos de 40 meses
        assertThat(res.monthsToGoal()).isLessThan(40);
        assertThat(res.totalInterestBrl()).isGreaterThan(BigDecimal.ZERO);
        assertThat(res.projectedFinalBalanceBrl()).isGreaterThanOrEqualTo(new BigDecimal("50000.00"));
        assertThat(res.timeline()).isNotEmpty();
    }

    @Test
    @DisplayName("Deve retornar 0 meses quando o valor guardado já atingiu a meta")
    void shouldReturnZeroMonthsWhenAlreadyReached() {
        when(exchangeRatePort.getQuoteInBrl(CurrencyCode.USD))
                .thenReturn(new ExchangeQuote(CurrencyCode.USD, new BigDecimal("5.0000"), "FALLBACK", Instant.now()));

        SavingsSimulationCommand cmd = new SavingsSimulationCommand(
                new BigDecimal("10000.00"),
                new BigDecimal("12500.00"),
                new BigDecimal("500.00"),
                new BigDecimal("10.00"),
                CurrencyCode.USD
        );

        SavingsSimulationResult res = service.simulate(cmd);

        assertThat(res.monthsToGoal()).isZero();
        assertThat(res.estimatedGoalDate()).isEqualTo(LocalDate.of(2026, 12, 16));
        assertThat(res.savedInCurrency()).isEqualByComparingTo("2500.00");
    }

    @Test
    @DisplayName("Deve lançar exceção de domínio quando aporte e juros são zero")
    void shouldThrowWhenMonthlyAndRateAreZero() {
        when(exchangeRatePort.getQuoteInBrl(CurrencyCode.BRL))
                .thenReturn(new ExchangeQuote(CurrencyCode.BRL, BigDecimal.ONE, "BASE", Instant.now()));

        SavingsSimulationCommand cmd = new SavingsSimulationCommand(
                new BigDecimal("10000.00"),
                new BigDecimal("1000.00"),
                BigDecimal.ZERO,
                BigDecimal.ZERO,
                CurrencyCode.BRL
        );

        assertThatThrownBy(() -> service.simulate(cmd))
                .isInstanceOf(InvalidSimulationException.class)
                .hasMessageContaining("não é possível alcançar a meta");
    }
}
