package com.mercearia.pontocerto.controllers;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.model.Aviso;
import com.mercearia.pontocerto.repositories.AvisoRepository;

@RestController
@RequestMapping("/avisos")
public class AvisoController {

    @Autowired
    private AvisoRepository avisoRepository;

    @GetMapping
    public List<Aviso> listar() {
        return avisoRepository.findAll();
    }

    @PostMapping
    public Aviso criar(@RequestBody Aviso aviso) {
        if (aviso.getDataPublicacao() == null) {
            aviso.setDataPublicacao(LocalDateTime.now());
        }
        return avisoRepository.save(aviso);
    }

    @PutMapping("/{id}")
    public Aviso atualizar(@PathVariable Long id, @RequestBody Aviso avisoAtualizado) {
        Aviso aviso = avisoRepository.findById(id).orElseThrow();
        aviso.setTitulo(avisoAtualizado.getTitulo());
        aviso.setConteudo(avisoAtualizado.getConteudo());
        aviso.setTipo(avisoAtualizado.getTipo());
        aviso.setDataExpiracao(avisoAtualizado.getDataExpiracao());
        aviso.setDataPublicacao(avisoAtualizado.getDataPublicacao());
        return avisoRepository.save(aviso);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        avisoRepository.deleteById(id);
    }

    @GetMapping("/ativos")
    public List<Aviso> listarAtivos() {
        return avisoRepository.findAll().stream()
                .filter(a -> a.getDataExpiracao() == null || a.getDataExpiracao().isAfter(LocalDateTime.now()))
                .toList();
    }
}
