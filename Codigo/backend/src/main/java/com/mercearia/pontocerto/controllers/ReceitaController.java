package com.mercearia.pontocerto.controllers;

import com.mercearia.pontocerto.dto.ReceitaRequestDTO;
import com.mercearia.pontocerto.dto.ReceitaResponseDTO;
import com.mercearia.pontocerto.services.ReceitaService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/receitas")
@RequiredArgsConstructor
public class ReceitaController {

    private final ReceitaService receitaService;

    @GetMapping
    public List<ReceitaResponseDTO> listar(Authentication auth) {
        return receitaService.listarReceitas(auth);
    }

    @PostMapping
    public ReceitaResponseDTO criar(Authentication auth, @RequestBody ReceitaRequestDTO dto) {
        return receitaService.criarReceita(auth, dto);
    }

    @PutMapping("/{idReceita}")
    public ReceitaResponseDTO atualizar(Authentication auth, 
                                        @PathVariable Long idReceita,
                                        @RequestBody ReceitaRequestDTO dto) {
        return receitaService.atualizarReceita(auth, idReceita, dto);
    }

    @DeleteMapping("/{idReceita}")
    public void excluir(Authentication auth, @PathVariable Long idReceita) {
        receitaService.excluirReceita(auth, idReceita);
    }
}
