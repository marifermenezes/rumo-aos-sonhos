package com.rumoaossonhos.api.adapter.in.web;

import com.rumoaossonhos.api.domain.model.SimulationModels.SavingsSimulationResult;
import com.rumoaossonhos.api.domain.service.SavingsSimulatorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class SavingsSimulationController {

    private final SavingsSimulatorService simulatorService;

    public SavingsSimulationController(SavingsSimulatorService simulatorService) {
        this.simulatorService = simulatorService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of("status", "UP", "service", "rumo-aos-sonhos-api", "timestamp", Instant.now().toString());
    }

    @PostMapping("/simulations/savings")
    public ResponseEntity<SavingsSimulationResult> simulate(@Valid @RequestBody SavingsSimulationRequest request) {
        return ResponseEntity.ok(simulatorService.simulate(request.toCommand()));
    }
}
