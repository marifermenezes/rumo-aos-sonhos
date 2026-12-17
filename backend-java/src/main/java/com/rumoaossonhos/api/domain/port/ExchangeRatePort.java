package com.rumoaossonhos.api.domain.port;

import com.rumoaossonhos.api.domain.model.CurrencyCode;
import com.rumoaossonhos.api.domain.model.SimulationModels.ExchangeQuote;

/**
 * Outbound Port (Arquitetura Hexagonal): desacopla o domínio financeiro
 * de qualquer provedor externo de cotação de câmbio.
 */
public interface ExchangeRatePort {
    ExchangeQuote getQuoteInBrl(CurrencyCode currency);
}
