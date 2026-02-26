package com.mercearia.pontocerto.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import com.mercearia.pontocerto.config.CustomUserDetails;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.dto.EnderecoDTO;
import com.mercearia.pontocerto.dto.EnderecoCreateDTO;
import com.mercearia.pontocerto.services.EnderecoService;

@RestController
@RequestMapping("/enderecos")
public class EnderecoController {

	@Autowired
	private EnderecoService enderecoService;

	@PostMapping
	public ResponseEntity<EnderecoDTO> criar(@RequestBody EnderecoCreateDTO dto,
			@AuthenticationPrincipal CustomUserDetails userDetails) {
		// Pega o username do usuário logado e passa para o service
		String username = userDetails.getUsername();
		EnderecoDTO endereco = enderecoService.criarEndereco(dto, username);
		return ResponseEntity.ok(endereco);
	}

	@GetMapping
	public ResponseEntity<List<EnderecoDTO>> listarTodos() {
		List<EnderecoDTO> lista = enderecoService.listarTodos();
		return ResponseEntity.ok(lista);
	}

	@GetMapping("/{id}")
	public ResponseEntity<EnderecoDTO> buscarPorId(@PathVariable Long id) {
		EnderecoDTO endereco = enderecoService.buscarPorId(id);
		return ResponseEntity.ok(endereco);
	}

	@PutMapping("/{id}")
	public ResponseEntity<EnderecoDTO> atualizar(@PathVariable Long id, @RequestBody EnderecoCreateDTO dto,
			@AuthenticationPrincipal CustomUserDetails userDetails) {
		// Pega o username para checagem de posse
		String username = userDetails.getUsername();
		EnderecoDTO endereco = enderecoService.atualizarEndereco(id, dto, username);
		return ResponseEntity.ok(endereco);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deletar(@PathVariable Long id,
			@AuthenticationPrincipal CustomUserDetails userDetails) {
		// Pega o username para checagem de posse
		String username = userDetails.getUsername();
		enderecoService.deletarEndereco(id, username);
		return ResponseEntity.noContent().build();
	}
}