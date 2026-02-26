package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.mercearia.pontocerto.dto.PromocaoDTO;
import com.mercearia.pontocerto.dto.PromocaoResponseDTO;
import com.mercearia.pontocerto.model.Promocao;
import com.mercearia.pontocerto.services.PromocaoService;

@RestController
@RequestMapping("/promocoes")
public class PromocaoController {

    private final PromocaoService promocaoService;

    public PromocaoController(PromocaoService promocaoService) {
        this.promocaoService = promocaoService;
    }

    @PostMapping
    public ResponseEntity<Promocao> criarPromocao(@RequestBody PromocaoDTO dto) {
        Promocao promocao = promocaoService.criarPromocao(dto);
        return ResponseEntity.ok(promocao);
    }

    @GetMapping
    public ResponseEntity<List<PromocaoResponseDTO>> listarAtivas() {
        List<PromocaoResponseDTO> promocoes = promocaoService.listarAtivas()
                .stream()
                .map(PromocaoResponseDTO::new)
                .toList();
        return ResponseEntity.ok(promocoes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Promocao> buscarPorId(@PathVariable Long id) {
        return promocaoService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<Promocao> atualizarPromocao(@PathVariable Long id, @RequestBody PromocaoDTO dto) {
        Promocao promocaoAtualizada = promocaoService.atualizarPromocao(id, dto);
        return ResponseEntity.ok(promocaoAtualizada);
    }

    @PutMapping("/{id}/encerrar")
    public ResponseEntity<Void> encerrarPromocao(@PathVariable Long id) {
        promocaoService.encerrarPromocao(id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletarPromocao(@PathVariable Long id) {
        promocaoService.deletarPromocao(id);
        return ResponseEntity.noContent().build();
    }
}
