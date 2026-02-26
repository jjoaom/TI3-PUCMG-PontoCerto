package com.mercearia.pontocerto.controllers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.mercearia.pontocerto.dto.AtualizarStatusRequestDTO;
import com.mercearia.pontocerto.dto.ResgateSolicitacaoRequestDTO;
import com.mercearia.pontocerto.model.ResgateSolicitacao;
import com.mercearia.pontocerto.services.ResgateSolicitacaoService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/resgates")
@RequiredArgsConstructor
public class ResgateSolicitacaoController {

    private final ResgateSolicitacaoService service;

    // Criar solicitação de resgate
    @PostMapping("/solicitar")
    public ResponseEntity<?> solicitar(@RequestBody ResgateSolicitacaoRequestDTO request) {
        ResgateSolicitacao s = service.criarSolicitacao(request);
        return ResponseEntity.ok(s);
    }

    // Validar código de retirada (retorna se existe)
    @GetMapping("/validar/{codigo}")
    public ResponseEntity<?> validarCodigo(@PathVariable String codigo) {
        boolean valido = service.validarCodigo(codigo);
        return ResponseEntity.ok(Map.of("codigo", codigo, "valido", valido));
    }

    // Buscar solicitação pelo código (para exibir detalhes)
    @GetMapping("/codigo/{codigo}")
    public ResponseEntity<?> buscarPorCodigo(@PathVariable String codigo) {

        var resgate = service.buscarPorCodigo(codigo);

        if (resgate.isPresent()) {
            return ResponseEntity.ok(resgate.get());
        }

        Map<String, String> erro = new HashMap<>();
        erro.put("erro", "Código não encontrado");

        return ResponseEntity.status(404).body(erro);
    }

    // Atualizar status do resgate
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> atualizarStatus(
            @PathVariable Long id,
            @RequestBody AtualizarStatusRequestDTO request) {

        ResgateSolicitacao s = service.atualizarStatus(id, request.getStatus());
        return ResponseEntity.ok(s);
    }

    @GetMapping
    public ResponseEntity<List<ResgateSolicitacao>> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/meus")
    public ResponseEntity<List<ResgateSolicitacao>> listarMeusResgates() {
        return ResponseEntity.ok(service.listarPorUsuarioLogado());
    }

    @PatchMapping("/{id}/confirmar-retirada")
    public ResponseEntity<?> confirmarRetirada(@PathVariable Long id) {

        ResgateSolicitacao s = service.confirmarRetirada(id);

        return ResponseEntity.ok(s);
    }

}
