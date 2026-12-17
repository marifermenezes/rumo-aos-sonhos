# Backend Java — Rumo aos Sonhos API

API REST em **Java 21 + Spring Boot 3** estruturada com **Arquitetura Hexagonal (Ports & Adapters)**.

## Estrutura
- `domain/model`: Records imutáveis (`SavingsSimulationCommand`, `SavingsSimulationResult`, `ExchangeQuote`) e `CurrencyCode`.
- `domain/port`: `ExchangeRatePort` (interface que desacopla o domínio de APIs externas).
- `domain/service`: `SavingsSimulatorService` — cálculo puro de juros compostos com `BigDecimal` + `RoundingMode.HALF_EVEN` (arredondamento bancário).
- `adapter/in/web`: `SavingsSimulationController` (`/api/v1/simulations/savings`) e `GlobalExceptionHandler` (erros RFC 7807 `ProblemDetail`).
- `adapter/out/fx`: `FrankfurterExchangeRateAdapter` — busca câmbio ao vivo na Frankfurter API com timeout e fallback gracioso.
- `config`: `SecurityConfig` (CORS + validação de JWT do Supabase via JWKS) e `DomainConfig`.

## Como rodar os testes (JUnit 5 + Mockito + MockMvc)
```powershell
cd backend-java
mvn test
```

## Como subir a API localmente
```powershell
cd backend-java
mvn spring-boot:run
```
A API sobe em `http://localhost:8080`.

### Ativar exigência de JWT do Supabase
```powershell
$env:REQUIRE_AUTH="true"
mvn spring-boot:run
```
