package com.rumoaossonhos.api.domain.service;

import com.rumoaossonhos.api.domain.exception.InvalidSimulationException;
import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.ExchangeQuote;
import com.rumoaossonhos.api.domain.model.SimulationModels.MonthlyProjectionPoint;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationCommand;
import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationResult;
import com.rumoaossonhos.api.domain.port.ExchangeRatePort;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.Clock;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * Serviço puro de domínio (sem acoplamento ao Spring ou HTTP).
 * Usa BigDecimal + RoundingMode.HALF_EVEN (arredondamento bancário padrão).
 */
public class SavingsSimulatorService {

    private static final int MAX_MONTHS = 600; // 50 anos
    private static final RoundingMode BANKING_ROUNDING = RoundingMode.HALF_EVEN;
    private static final MathContext CALC_CTX = MathContext.DECIMAL64;

    private final ExchangeRatePort exchangeRatePort;
    private final Clock clock;

    public SavingsSimulatorService(ExchangeRatePort exchangeRatePort, Clock clock) {
        this.exchangeRatePort = exchangeRatePort;
        this.clock = clock;
    }

    public SavingsSimulationResult simulate(SavingsSimulationCommand cmd) {
        validate(cmd);

        BigDecimal target = money(cmd.targetAmountBrl());
        BigDecimal balance = money(cmd.currentSavedBrl());
        BigDecimal monthly = money(cmd.monthlyContributionBrl());
        BigDecimal monthlyRate = toMonthlyRate(cmd.annualRatePercent());

        CurrencyCode currency = cmd.targetCurrency() != null ? cmd.targetCurrency() : CurrencyCode.BRL;
        ExchangeQuote quote = exchangeRatePort.getQuoteInBrl(currency);

        LocalDate today = LocalDate.now(clock);
        List<MonthlyProjectionPoint> timeline = new ArrayList<>();
        timeline.add(new MonthlyProjectionPoint(0, balance, balance, BigDecimal.ZERO.setScale(2, BANKING_ROUNDING)));

        if (balance.compareTo(target) >= 0) {
            return buildResult(0, today, balance, balance, BigDecimal.ZERO, target, balance, monthly, quote, timeline);
        }

        if (monthly.compareTo(BigDecimal.ZERO) == 0 && monthlyRate.compareTo(BigDecimal.ZERO) == 0) {
            throw new InvalidSimulationException(
                    "Com aporte mensal zero e rendimento zero, não é possível alcançar a meta.");
        }

        BigDecimal totalContributed = balance;
        BigDecimal totalInterest = BigDecimal.ZERO;
        int months = 0;

        while (balance.compareTo(target) < 0 && months < MAX_MONTHS) {
            months++;
            BigDecimal interest = balance.multiply(monthlyRate, CALC_CTX).setScale(2, BANKING_ROUNDING);
            balance = balance.add(interest).add(monthly);
            totalContributed = totalContributed.add(monthly);
            totalInterest = totalInterest.add(interest);

            // Guarda pontos da linha do tempo (todos nos 12 primeiros meses, depois a cada 3 meses + mês final)
            if (months <= 12 || months % 3 == 0 || balance.compareTo(target) >= 0) {
                timeline.add(new MonthlyProjectionPoint(months, money(balance), money(totalContributed), money(totalInterest)));
            }
        }

        if (balance.compareTo(target) < 0) {
            throw new InvalidSimulationException(
                    "A meta ultrapassa 50 anos com os valores informados. Tente aumentar o aporte mensal.");
        }

        return buildResult(
                months,
                today.plusMonths(months),
                money(balance),
                money(totalContributed),
                money(totalInterest),
                target,
                money(cmd.currentSavedBrl()),
                monthly,
                quote,
                timeline
        );
    }

    private SavingsSimulationResult buildResult(
            int months,
            LocalDate estimatedDate,
            BigDecimal finalBalance,
            BigDecimal totalContributed,
            BigDecimal totalInterest,
            BigDecimal targetBrl,
            BigDecimal savedBrl,
            BigDecimal monthlyBrl,
            ExchangeQuote quote,
            List<MonthlyProjectionPoint> timeline
    ) {
        BigDecimal rate = quote.brlPerUnit();
        return new SavingsSimulationResult(
                months,
                estimatedDate,
                money(finalBalance),
                money(totalContributed),
                money(totalInterest),
                convert(targetBrl, rate),
                convert(savedBrl, rate),
                convert(monthlyBrl, rate),
                quote,
                List.copyOf(timeline)
        );
    }

    private void validate(SavingsSimulationCommand cmd) {
        if (cmd == null) {
            throw new InvalidSimulationException("Dados da simulação são obrigatórios.");
        }
        if (cmd.targetAmountBrl() == null || cmd.targetAmountBrl().compareTo(BigDecimal.ZERO) <= 0) {
            throw new InvalidSimulationException("O valor da meta deve ser maior que zero.");
        }
        if (cmd.currentSavedBrl() == null || cmd.currentSavedBrl().compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidSimulationException("O valor já guardado não pode ser negativo.");
        }
        if (cmd.monthlyContributionBrl() == null || cmd.monthlyContributionBrl().compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidSimulationException("O aporte mensal não pode ser negativo.");
        }
        if (cmd.annualRatePercent() == null || cmd.annualRatePercent().compareTo(BigDecimal.ZERO) < 0) {
            throw new InvalidSimulationException("A taxa anual não pode ser negativa.");
        }
    }

    /** Converte taxa anual composta (% a.a.) em taxa mensal equivalente: (1 + r)^(1/12) - 1. */
    private BigDecimal toMonthlyRate(BigDecimal annualRatePercent) {
        if (annualRatePercent.compareTo(BigDecimal.ZERO) == 0) {
            return BigDecimal.ZERO;
        }
        double annual = annualRatePercent.doubleValue() / 100.0;
        double monthly = Math.pow(1.0 + annual, 1.0 / 12.0) - 1.0;
        return BigDecimal.valueOf(monthly);
    }

    private BigDecimal convert(BigDecimal amountBrl, BigDecimal brlPerUnit) {
        return amountBrl.divide(brlPerUnit, 2, BANKING_ROUNDING);
    }

    private BigDecimal money(BigDecimal value) {
        return value.setScale(2, BANKING_ROUNDING);
    }
}
