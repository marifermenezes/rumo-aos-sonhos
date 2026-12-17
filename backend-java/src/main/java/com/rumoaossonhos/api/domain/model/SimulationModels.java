package com.rumoaossonhos.api.domain.model;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class SimulationModels {
    private SimulationModels() {}

    public record SavingsSimulationCommand(
            BigDecimal targetAmountBrl,
            BigDecimal currentSavedBrl,
            BigDecimal monthlyContributionBrl,
            BigDecimal annualRatePercent,
            CurrencyCode targetCurrency
    ) {}

    public record ExchangeQuote(
            CurrencyCode currency,
            BigDecimal brlPerUnit,
            String source,
            Instant fetchedAt
    ) {}

    public record MonthlyProjectionPoint(
            int month,
            BigDecimal balanceBrl,
            BigDecimal totalContributedBrl,
            BigDecimal totalInterestBrl
    ) {}

    public record SavingsSimulationResult(
            int monthsToGoal,
            LocalDate estimatedGoalDate,
            BigDecimal projectedFinalBalanceBrl,
            BigDecimal totalContributedBrl,
            BigDecimal totalInterestBrl,
            BigDecimal targetInCurrency,
            BigDecimal savedInCurrency,
            BigDecimal monthlyInCurrency,
            ExchangeQuote quote,
            List<MonthlyProjectionPoint> timeline
    ) {}
}
