package com.mercearia.pontocerto.controllers;

import java.security.Principal;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.mercearia.pontocerto.model.Role;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.services.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping
    public ResponseEntity<List<User>> getAll() {
        List<User> users = userService.findAll();
        return ResponseEntity.ok(users);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody User userRequest) {
        // valida se o username já existe
        if (userService.existsByUsername(userRequest.getUsername())) {
            return ResponseEntity.status(400).body("Nome de usuário já existe!");
        }

        // valida se o email já existe
        if (userService.existsByEmail(userRequest.getEmail())) {
            return ResponseEntity.status(400).body("Email já existe!");
        }

        // codifica a senha
        userRequest.setPassword(userService.encodePassword(userRequest.getPassword()));

        // se não vier role, define como USER por padrão
        if (userRequest.getRoles() == null || userRequest.getRoles().isEmpty()) {
            userRequest.setRoles(Set.of(Role.USER));
        }

        User savedUser = userService.save(userRequest);
        return ResponseEntity.ok(savedUser);
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody User userRequest) {
        return userService.findById(id)
                .map(existingUser -> {
                    existingUser.setUsername(userRequest.getUsername());
                    // atualiza email se fornecido
                    if (userRequest.getEmail() != null && !userRequest.getEmail().isBlank()) {
                        Optional<User> userWithEmail = userService.findByEmail(userRequest.getEmail());
                        if (userWithEmail.isPresent() && !userWithEmail.get().getId().equals(id)) {
                            return ResponseEntity.status(400).body("Email já está em uso.");
                        }
                        existingUser.setEmail(userRequest.getEmail());
                    }

                    // atualiza a senha apenas se fornecida
                    if (userRequest.getPassword() != null && !userRequest.getPassword().isBlank()) {
                        existingUser.setPassword(userService.encodePassword(userRequest.getPassword()));
                    }

                    // atualiza roles
                    if (userRequest.getRoles() != null && !userRequest.getRoles().isEmpty()) {
                        existingUser.setRoles(userRequest.getRoles());
                    }

                    User updatedUser = userService.save(existingUser);
                    return ResponseEntity.ok(updatedUser);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        return userService.findById(id)
                .map(user -> {
                    userService.delete(user);
                    return ResponseEntity.noContent().build();
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        return userService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    
    @PutMapping("/me/pontos")
    public ResponseEntity<?> atualizarMeusPontos(@RequestBody int novosPontos, Principal principal) {
        String email = principal.getName();
        Optional<User> optionalUsuario = userService.findByEmail(email);

        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.status(404).body("Usuário não encontrado.");
        }

        User usuario = optionalUsuario.get();
        usuario.setPontos(novosPontos);
        User atualizado = userService.save(usuario);

        return ResponseEntity.ok(atualizado);
    }

    // a pontuação passada  para esse endpoint é adicionada a pontução ja existente em banco do usuário
    @PatchMapping("/me/pontos")
    public ResponseEntity<?> alterarPontuacao(@RequestBody int deltaPontos, Principal principal) {
        String email = principal.getName();
        Optional<User> optionalUsuario = userService.findByEmail(email);

        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.status(404).body("Usuário não encontrado.");
        }

        User usuario = optionalUsuario.get();
        usuario.setPontos(usuario.getPontos() + deltaPontos);
        User atualizado = userService.save(usuario);

        return ResponseEntity.ok(atualizado);
    }


    @GetMapping("/me")
    public ResponseEntity<?> getMeuUsuario(Principal principal) {
        String email = principal.getName();
        Optional<User> optionalUsuario = userService.findByEmail(email);

        if (optionalUsuario.isEmpty()) {
            return ResponseEntity.status(404).body("Usuário não encontrado.");
        }

        return ResponseEntity.ok(optionalUsuario.get());
    }

}
