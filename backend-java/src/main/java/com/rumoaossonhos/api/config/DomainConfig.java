package com.rumoaossonhos.api.config;

import com.rumoaossonhos.api.domain.port.ExchangeRatePort;
import com.rumoaossonhos.api.domain.service.SavingsSimulatorService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;

@Configuration
public class DomainConfig {

    @Bean
    public Clock systemClock() {
        return Clock.systemDefaultZone();
    }

    @Bean
    public SavingsSimulatorService savingsSimulatorService(ExchangeRatePort exchangeRatePort, Clock clock) {
        return new SavingsSimulatorService(exchangeRatePort, clock);
    }
}
