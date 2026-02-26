package com.mercearia.pontocerto.controllers;

import java.time.LocalDate;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.HtmlUtils;

import com.mercearia.pontocerto.dto.AuthRequest;
import com.mercearia.pontocerto.dto.AuthResponse;
import com.mercearia.pontocerto.dto.CustomerCreateDTO;
import com.mercearia.pontocerto.dto.CustomerDTO;
import com.mercearia.pontocerto.dto.CustomerProfileDTO;
import com.mercearia.pontocerto.dto.ForgotPasswordRequest;
import com.mercearia.pontocerto.dto.ResetPasswordRequest;
import com.mercearia.pontocerto.dto.VerificationRequest;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.model.VerificationToken;
import com.mercearia.pontocerto.model.VerificationToken.TokenType;
import com.mercearia.pontocerto.repositories.CustomerRepository;
import com.mercearia.pontocerto.repositories.UserRepository;
import com.mercearia.pontocerto.services.CustomUserDetailsService;
import com.mercearia.pontocerto.services.CustomerService;
import com.mercearia.pontocerto.services.EmailService;
import com.mercearia.pontocerto.services.JwtService;
import com.mercearia.pontocerto.services.UserService;
import com.mercearia.pontocerto.services.VerificationTokenService;

import jakarta.mail.MessagingException;
import jakarta.servlet.http.HttpServletResponse;

@RestController
@RequestMapping("/auth")
public class AuthController {

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    private static final String USER_NOT_FOUND_MESSAGE = "Usuário não encontrado";

    @Autowired
    private AuthenticationManager authenticationManager;
    @Autowired
    private JwtService jwtService;
    @Autowired
    private VerificationTokenService tokenService;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private CustomerRepository customerRepository;
    @Autowired
    private CustomUserDetailsService customUserDetailsService;

    @Autowired
    private UserService userService;
    @Autowired
    private EmailService emailService;
    @Autowired
    private CustomerService customerService;

    @Value("${app.frontend.url:}")
    private String frontendUrl;

    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    private static final long ACCESS_TOKEN_EXP_SECONDS = 15 * 60; // 15 min
    private static final long REFRESH_TOKEN_EXP_SECONDS = 7 * 24 * 60 * 60; // 7 dias

    @Value("${jwt.cookie-name:jwt}")
    private String jwtCookieName;

    @Value("${jwt.refresh-cookie-name:refresh}")
    private String refreshCookieName;

    // -------------------- Helper de validação CRLF --------------------
    private static void validateNoCRLF(String name, String value) {
        if (value == null) return;
        if (value.contains("\r") || value.contains("\n")) {
            throw new IllegalArgumentException(name + " não pode conter CRLF.");
        }
    }

    // -------------------- LOGIN --------------------
    @PostMapping("/login")
    public ResponseEntity<Object> login(@RequestBody AuthRequest authRequest, HttpServletResponse response) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword())
            );

            User user = userRepository.findByUsername(authRequest.getUsername())
                    .orElseThrow(() -> new UsernameNotFoundException(USER_NOT_FOUND_MESSAGE));

            if (!user.getEnabled()) {
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body(Map.of("error", "Conta não verificada. Verifique seu e-mail para ativar a conta."));
            }

            Set<String> roles = user.getRoles().stream().map(Enum::name).collect(Collectors.toSet());

            String accessToken = jwtService.generateToken(user.getUsername(), roles);
            String refreshToken = jwtService.generateRefreshToken(user.getUsername(), roles);

            String effectiveJwtCookieName = 
                    (jwtCookieName != null && !jwtCookieName.isBlank()) ? jwtCookieName : "jwt";

            String effectiveRefreshCookieName = 
                    (refreshCookieName != null && !refreshCookieName.isBlank()) ? refreshCookieName : "refresh";

            ResponseCookie jwtCookie = ResponseCookie
                    .from(effectiveJwtCookieName, accessToken)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite("Strict")
                    .path("/")
                    .maxAge(ACCESS_TOKEN_EXP_SECONDS)
                    .build();

            ResponseCookie refreshCookie = ResponseCookie
                    .from(effectiveRefreshCookieName, refreshToken)
                    .httpOnly(true)
                    .secure(cookieSecure)
                    .sameSite("Strict")
                    .path("/auth/refresh")
                    .maxAge(REFRESH_TOKEN_EXP_SECONDS)
                    .build();

            validateNoCRLF("jwt-token", accessToken);
            validateNoCRLF("refresh-token", refreshToken);

            response.addHeader(HttpHeaders.SET_COOKIE, jwtCookie.toString());
            response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

            return ResponseEntity.ok(new AuthResponse(accessToken, roles));

        } catch (AuthenticationException e) {
            log.warn("Falha no login para o usuário: {}", authRequest.getUsername());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Credenciais inválidas."));
        }
    }

    // -------------------- REFRESH --------------------
    @PostMapping("/refresh")
    public ResponseEntity<Object> refreshToken(
            @CookieValue(value = "refresh", required = false) String refreshToken,
            HttpServletResponse response
    ) {
        if (refreshToken == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Token de refresh não encontrado."));
        }

        try {
            validateNoCRLF("refresh", refreshToken);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Token de refresh inválido."));
        }

        try {
            String username = jwtService.extractUsername(refreshToken);
            UserDetails userDetails = customUserDetailsService.loadUserByUsername(username);

            if (jwtService.isTokenValid(refreshToken, userDetails)) {

                User user = userRepository.findByUsername(username)
                        .orElseThrow(() -> new UsernameNotFoundException(USER_NOT_FOUND_MESSAGE));

                Set<String> roles = user.getRoles().stream().map(Enum::name).collect(Collectors.toSet());
                String newAccessToken = jwtService.generateToken(user.getUsername(), roles);

                String effectiveJwtCookieName = 
                        (jwtCookieName != null && !jwtCookieName.isBlank()) ? jwtCookieName : "jwt";

                ResponseCookie jwtCookie = ResponseCookie
                        .from(effectiveJwtCookieName, newAccessToken)
                        .httpOnly(true)
                        .secure(cookieSecure)
                        .sameSite("Strict")
                        .path("/")
                        .maxAge(ACCESS_TOKEN_EXP_SECONDS)
                        .build();

                validateNoCRLF("jwt", jwtCookie.toString());

                response.addHeader(HttpHeaders.SET_COOKIE, jwtCookie.toString());

                return ResponseEntity.ok(new AuthResponse(newAccessToken, roles));
            }

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Token de refresh inválido ou expirado."));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Token de refresh inválido."));
        }
    }

    // -------------------- REGISTER --------------------
    @PostMapping("/register")
    @Transactional
    public ResponseEntity<Object> register(@RequestBody CustomerCreateDTO dto, HttpServletResponse response) {
        try {
            CustomerDTO newCustomer = customerService.createCustomer(dto);

            if (newCustomer.getUser() != null) {

                var userDto = newCustomer.getUser();
                Set<String> roles = userDto.getRoles() != null ? userDto.getRoles() : Set.of("USER");

                String accessToken = jwtService.generateToken(userDto.getUsername(), roles);
                String refreshToken = jwtService.generateRefreshToken(userDto.getUsername(), roles);

                String effectiveJwtCookieName = 
                        (jwtCookieName != null && !jwtCookieName.isBlank()) ? jwtCookieName : "jwt";

                String effectiveRefreshCookieName = 
                        (refreshCookieName != null && !refreshCookieName.isBlank()) ? refreshCookieName : "refresh";

                ResponseCookie jwtCookie = ResponseCookie
                        .from(effectiveJwtCookieName, accessToken)
                        .httpOnly(true)
                        .secure(cookieSecure)
                        .sameSite("Strict")
                        .path("/")
                        .maxAge(ACCESS_TOKEN_EXP_SECONDS)
                        .build();

                ResponseCookie refreshCookie = ResponseCookie
                        .from(effectiveRefreshCookieName, refreshToken)
                        .httpOnly(true)
                        .secure(cookieSecure)
                        .sameSite("Strict")
                        .path("/auth/refresh")
                        .maxAge(REFRESH_TOKEN_EXP_SECONDS)
                        .build();

                validateNoCRLF("jwt-token", accessToken);
                validateNoCRLF("refresh-token", refreshToken);

                response.addHeader(HttpHeaders.SET_COOKIE, jwtCookie.toString());
                response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());
            }

            return ResponseEntity.ok(newCustomer);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (Exception e) {
            log.error("Erro no register: {}", e.getMessage(), e);
            return ResponseEntity.status(500).body("Erro interno no servidor.");
        }
    }

    // ------------------------ VERIFY ------------------------
    @PostMapping("/verify")
    @Transactional
    public ResponseEntity<Object> verifyAccount(@RequestBody VerificationRequest request) {
        try {
            tokenService.validateAndConsumeToken(request.getCode(), TokenType.CONFIRMATION);

            User user = userRepository.findByEmail(request.getEmail())
                    .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com este email"));

            user.setEnabled(true);
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Conta verificada com sucesso."));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ------------------------ LOGOUT ------------------------
    @PostMapping("/logout")
    public ResponseEntity<Object> logout(HttpServletResponse response) {

        String effectiveJwtCookieName = 
                (jwtCookieName != null && !jwtCookieName.isBlank()) ? jwtCookieName : "jwt";

        String effectiveRefreshCookieName = 
                (refreshCookieName != null && !refreshCookieName.isBlank()) ? refreshCookieName : "refresh";

        ResponseCookie cookie = ResponseCookie
                .from(effectiveJwtCookieName, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path("/")
                .maxAge(0)
                .build();

        ResponseCookie refreshCookie = ResponseCookie
                .from(effectiveRefreshCookieName, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite("Strict")
                .path("/auth/refresh")
                .maxAge(0)
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        response.addHeader(HttpHeaders.SET_COOKIE, refreshCookie.toString());

        return ResponseEntity.ok(Map.of("message", "Logout realizado com sucesso"));
    }

    // ------------------------ FORGOT PASSWORD ------------------------
    @PostMapping("/forgot-password")
    public ResponseEntity<Object> forgotPassword(@RequestBody ForgotPasswordRequest request) {

        User user = userRepository.findByEmail(request.getEmail()).orElse(null);

        if (user != null && user.getEnabled()) {
            VerificationToken token = tokenService.createToken(user, TokenType.RESET_PASSWORD, 15);

            try {
                emailService.sendEmailHtmlSync(
                        user.getEmail(),
                        "Seu código de reset de senha",
                        "reset-password-email",
                        Map.of(
                                "name", user.getUsername(),
                                "verificationCode", token.getToken(),
                                "year", String.valueOf(LocalDate.now().getYear())
                        ),
                        3,
                        1000
                );

            } catch (MessagingException mex) {
                log.warn("Falha ao enviar email de reset para {}: {}", user.getEmail(), mex.getMessage());

            } catch (Exception e) {
                log.warn("Erro inesperado ao enviar email de reset: {}", e.getMessage());
            }
        }

        return ResponseEntity.ok(
                Map.of("message", "Se o email estiver cadastrado, um código de reset será enviado.")
        );
    }

    // ------------------------ RESET PASSWORD ------------------------
    @PostMapping("/reset-password")
    @Transactional
    public ResponseEntity<Object> resetPassword(@RequestBody ResetPasswordRequest request) {

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body("As senhas não conferem.");
        }

        try {
            VerificationToken token = 
                    tokenService.validateAndConsumeToken(request.getCode(), TokenType.RESET_PASSWORD);

            User user = token.getUser();

            if (!user.getEmail().equals(request.getEmail())) {
                return ResponseEntity.badRequest().body("Token inválido para este email.");
            }

            user.setPassword(userService.encodePassword(request.getNewPassword()));
            userRepository.save(user);

            return ResponseEntity.ok(Map.of("message", "Senha alterada com sucesso."));

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ================= PERFIL =================
    @GetMapping("/me")
    @Transactional(readOnly = true)
    public ResponseEntity<Object> getMe(@AuthenticationPrincipal UserDetails loggedUser) {

        if (loggedUser == null) {
            return ResponseEntity.status(401).build();
        }

        CustomerProfileDTO profile =
                customerService.getProfileByUsernameWithEnderecos(loggedUser.getUsername());

        return ResponseEntity.ok(profile);
    }

    @GetMapping("/me/id")
    public ResponseEntity<Object> myId(@AuthenticationPrincipal UserDetails loggedUser) {

        if (loggedUser == null) {
            return ResponseEntity.status(401).build();
        }

        User user = userRepository.findByUsername(loggedUser.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException(USER_NOT_FOUND_MESSAGE));

        return ResponseEntity.ok(user.getId());
    }

    @GetMapping("/me/username")
    public ResponseEntity<Object> myUsername(@AuthenticationPrincipal UserDetails loggedUser) {

        if (loggedUser == null) {
            return ResponseEntity.status(401).build();
        }

        User user = userRepository.findByUsername(loggedUser.getUsername())
                .orElseThrow(() -> new UsernameNotFoundException(USER_NOT_FOUND_MESSAGE));

        String sanitizedUsername = HtmlUtils.htmlEscape(user.getUsername());

        return ResponseEntity.ok(sanitizedUsername);
    }

    @GetMapping("/me/name")
    public ResponseEntity<Object> myName(@AuthenticationPrincipal UserDetails loggedUser) {

        if (loggedUser == null) {
            return ResponseEntity.status(401).build();
        }

        var customer = customerRepository.findByUserUsernameWithEnderecos(loggedUser.getUsername())
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        return ResponseEntity.ok(Map.of("name", customer.getName()));
    }

}
