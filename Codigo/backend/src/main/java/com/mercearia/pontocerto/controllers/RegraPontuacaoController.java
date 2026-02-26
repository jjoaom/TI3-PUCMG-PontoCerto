package com.mercearia.pontocerto.controllers;

import com.mercearia.pontocerto.model.RegraPontuacao;
import com.mercearia.pontocerto.services.RegraPontuacaoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/regras-pontuacao")
public class RegraPontuacaoController {

    private final RegraPontuacaoService regraPontuacaoService;

    public RegraPontuacaoController(RegraPontuacaoService regraPontuacaoService) {
        this.regraPontuacaoService = regraPontuacaoService;
    }

    @GetMapping
    public ResponseEntity<List<RegraPontuacao>> listarTodos() {
        return ResponseEntity.ok(regraPontuacaoService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<RegraPontuacao> buscarPorId(@PathVariable Long id) {
        return regraPontuacaoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<RegraPontuacao> criar(@RequestBody RegraPontuacao regraPontuacao) {
        return ResponseEntity.ok(regraPontuacaoService.salvar(regraPontuacao));
    }

    @PutMapping("/{id}")
    public ResponseEntity<RegraPontuacao> atualizar(@PathVariable Long id, @RequestBody RegraPontuacao regraAtualizada) {
        return ResponseEntity.ok(regraPontuacaoService.atualizar(id, regraAtualizada));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        regraPontuacaoService.deletar(id);
        return ResponseEntity.noContent().build();
    }
}
