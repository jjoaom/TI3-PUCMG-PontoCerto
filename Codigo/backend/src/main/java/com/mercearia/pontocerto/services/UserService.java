package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.PedidoDTO;
import com.mercearia.pontocerto.model.Pedido;
import com.mercearia.pontocerto.model.Role;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.PedidoRepository;
import com.mercearia.pontocerto.repositories.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PedidoRepository pedidoRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordValidationService passwordValidationService;

    @Transactional
    public User save(User user) {
        if (user.getPassword() != null) {
            user.setPassword(passwordEncoder.encode(user.getPassword()));
        }
        return userRepository.save(user);
    }

    @Transactional
    public User createUser(String username, String password, Set<Role> roles, String email) {

        passwordValidationService.validate(password);

        User user = User.builder()
                .username(username)
                .password(passwordEncoder.encode(password))
                .roles(roles)
                .email(email)
                .enabled(true)
                .build();
        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(Long id, User updatedUser) {
        return userRepository.findById(id).map(existingUser -> {
            // Atualiza username
            if (updatedUser.getUsername() != null && !updatedUser.getUsername().isBlank()) {
                existingUser.setUsername(updatedUser.getUsername());
            }

            // Atualiza email
            if (updatedUser.getEmail() != null && !updatedUser.getEmail().isBlank()) {
                existingUser.setEmail(updatedUser.getEmail());
            }

            // Atualiza enabled
            if (updatedUser.getEnabled() != null) {
                existingUser.setEnabled(updatedUser.getEnabled());
            }

            // Atualiza roles
            if (updatedUser.getRoles() != null && !updatedUser.getRoles().isEmpty()) {
                existingUser.setRoles(updatedUser.getRoles());
            }

            // Atualiza senha apenas se fornecida
            if (updatedUser.getPassword() != null && !updatedUser.getPassword().isBlank()) {
                passwordValidationService.validate(updatedUser.getPassword());
                existingUser.setPassword(passwordEncoder.encode(updatedUser.getPassword()));
            }

            return userRepository.save(existingUser);
        }).orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<User> findAll() {
        return userRepository.findAll();
    }

    @Transactional(readOnly = true)
    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    @Transactional(readOnly = true)
    public Optional<User> findByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Transactional
    public void delete(User user) {
        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public boolean existsByUsername(String username) {
        return userRepository.findByUsername(username).isPresent();
    }

    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.findByEmail(email).isPresent();
    }

    public String encodePassword(String rawPassword) {
        return passwordEncoder.encode(rawPassword);
    }

    public Long obterUserIdPorUsername(String username) {
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
    }

    // Método para listar pedidos de um usuário
    public List<PedidoDTO> listarPedidosPorUsuario(String username) {
        Long userId = obterUserIdPorUsername(username);
        List<Pedido> pedidos = pedidoRepository.findByUserId(userId);
        return pedidos.stream()
                .map(PedidoDTO::new)
                .collect(Collectors.toList());
    }
}
