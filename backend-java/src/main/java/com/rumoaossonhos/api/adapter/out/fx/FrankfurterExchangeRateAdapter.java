package com.rumoaossonhos.api.adapter.out.fx;

import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.ExchangeQuote;
import com.rumoaossonhos.api.domain.port.ExchangeRatePort;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.Map;

/**
 * Adapter de saída para cotação de câmbio (Frankfurter API — gratuita, sem chave).
 * Em caso de falha/timeout, aplica degradação graciosa com taxas de referência.
 */
@Component
public class FrankfurterExchangeRateAdapter implements ExchangeRatePort {

    private static final Logger log = LoggerFactory.getLogger(FrankfurterExchangeRateAdapter.class);

    private static final Map<CurrencyCode, BigDecimal> FALLBACK_BRL_PER_UNIT = Map.of(
            CurrencyCode.BRL, BigDecimal.ONE,
            CurrencyCode.EUR, new BigDecimal("6.20"),
            CurrencyCode.USD, new BigDecimal("5.75"),
            CurrencyCode.CAD, new BigDecimal("4.15"),
            CurrencyCode.GBP, new BigDecimal("7.35")
    );

    private final RestClient restClient;

    public FrankfurterExchangeRateAdapter(
            @Value("${app.fx.base-url:https://api.frankfurter.app}") String baseUrl,
            @Value("${app.fx.timeout-ms:2500}") int timeoutMs
    ) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(timeoutMs);
        factory.setReadTimeout(timeoutMs);
        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
    }

    @Override
    public ExchangeQuote getQuoteInBrl(CurrencyCode currency) {
        if (currency == CurrencyCode.BRL) {
            return new ExchangeQuote(CurrencyCode.BRL, BigDecimal.ONE.setScale(4, RoundingMode.HALF_EVEN), "BASE", Instant.now());
        }
        try {
            FrankfurterResponse resp = restClient.get()
                    .uri("/latest?from={from}&to=BRL", currency.name())
                    .retrieve()
                    .body(FrankfurterResponse.class);

            if (resp != null && resp.rates() != null && resp.rates().get("BRL") != null) {
                BigDecimal rate = resp.rates().get("BRL").setScale(4, RoundingMode.HALF_EVEN);
                return new ExchangeQuote(currency, rate, "LIVE", Instant.now());
            }
        } catch (Exception ex) {
            log.warn("Falha ao buscar cotação ao vivo para {}: {} — usando taxa de referência.", currency, ex.getMessage());
        }
        BigDecimal fallback = FALLBACK_BRL_PER_UNIT.getOrDefault(currency, BigDecimal.ONE)
                .setScale(4, RoundingMode.HALF_EVEN);
        return new ExchangeQuote(currency, fallback, "FALLBACK", Instant.now());
    }

    private record FrankfurterResponse(String base, String date, Map<String, BigDecimal> rates) {}
}
