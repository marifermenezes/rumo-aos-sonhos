package com.rumoaossonhos.api.adapter.in.web;

import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationCommand;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record SavingsSimulationRequest(
        @NotNull(message = "Informe o valor alvo da meta")
        @Positive(message = "O valor alvo deve ser maior que zero")
        BigDecimal targetAmountBrl,

        @NotNull(message = "Informe o valor já guardado")
        @DecimalMin(value = "0.0", message = "O valor guardado não pode ser negativo")
        BigDecimal currentSavedBrl,

        @NotNull(message = "Informe o aporte mensal")
        @DecimalMin(value = "0.0", message = "O aporte mensal não pode ser negativo")
        BigDecimal monthlyContributionBrl,

        @NotNull(message = "Informe o rendimento anual estimado")
        @DecimalMin(value = "0.0", message = "A taxa anual não pode ser negativa")
        @DecimalMax(value = "100.0", message = "A taxa anual máxima permitida é 100%")
        BigDecimal annualRatePercent,

        CurrencyCode targetCurrency
) {
    public SavingsSimulationCommand toCommand() {
        return new SavingsSimulationCommand(
                targetAmountBrl,
                currentSavedBrl,
                monthlyContributionBrl,
                annualRatePercent,
                targetCurrency != null ? targetCurrency : CurrencyCode.BRL
        );
    }
}
