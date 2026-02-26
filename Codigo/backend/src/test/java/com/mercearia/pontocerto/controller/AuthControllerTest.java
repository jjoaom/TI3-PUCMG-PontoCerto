package com.mercearia.pontocerto.controller;

import com.mercearia.pontocerto.dto.AuthResponse;
import com.mercearia.pontocerto.model.Role;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.UserRepository;
import com.mercearia.pontocerto.services.JwtService;
import com.mercearia.pontocerto.services.CustomUserDetailsService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.Optional;
import java.util.Set;

import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(controllers = com.mercearia.pontocerto.controllers.AuthController.class)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AuthenticationManager authenticationManager;

    @MockBean
    private JwtService jwtService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private CustomUserDetailsService customUserDetailsService;

        @MockBean
        private com.mercearia.pontocerto.services.VerificationTokenService verificationTokenService;

        @MockBean
        private com.mercearia.pontocerto.repositories.CustomerRepository customerRepository;

        @MockBean
        private com.mercearia.pontocerto.services.EmailService emailService;

        @MockBean
        private com.mercearia.pontocerto.services.CustomerService customerService;

        @MockBean
        private com.mercearia.pontocerto.services.UserService userService;

    @Test
    @DisplayName("Login com sucesso retorna 200 e tokens + cookies")
    void login_sucesso() throws Exception {
        Mockito.when(authenticationManager.authenticate(new UsernamePasswordAuthenticationToken("user", "Secret123!")))
                .thenReturn(null); // apenas não lançar exceção

        User user = User.builder()
                .username("user")
                .roles(Set.of(Role.USER))
                .enabled(true)
                .build();
        Mockito.when(userRepository.findByUsername(eq("user"))).thenReturn(Optional.of(user));

        Mockito.when(jwtService.generateToken(eq("user"), eq(Set.of("USER")))).thenReturn("access-token");
        Mockito.when(jwtService.generateRefreshToken(eq("user"), eq(Set.of("USER")))).thenReturn("refresh-token");

        String body = "{\"username\":\"user\",\"password\":\"Secret123!\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.token").value("access-token"))
                .andExpect(jsonPath("$.roles[0]").value("USER"))
                .andExpect(cookie().value("jwt", "access-token"))
                .andExpect(cookie().value("refresh", "refresh-token"));
    }

    @Test
    @DisplayName("Login com conta não verificada retorna 403")
    void login_conta_nao_verificada() throws Exception {
        Mockito.when(authenticationManager.authenticate(new UsernamePasswordAuthenticationToken("user", "Secret123!")))
                .thenReturn(null);

        User user = User.builder()
                .username("user")
                .roles(Set.of(Role.USER))
                .enabled(false)
                .build();
        Mockito.when(userRepository.findByUsername(eq("user"))).thenReturn(Optional.of(user));

        String body = "{\"username\":\"user\",\"password\":\"Secret123!\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    @DisplayName("Login com senha incorreta retorna 401")
    void login_senha_incorreta() throws Exception {
        Mockito.when(authenticationManager.authenticate(new UsernamePasswordAuthenticationToken("user", "wrong")))
                .thenThrow(new org.springframework.security.core.AuthenticationException("bad") {});

        String body = "{\"username\":\"user\",\"password\":\"wrong\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").exists());
    }

    @Test
    @DisplayName("Refresh token válido retorna novo access token")
    void refresh_valido() throws Exception {
        String refreshToken = "refresh-token";
        Mockito.when(jwtService.extractUsername(eq(refreshToken))).thenReturn("user");
        UserDetails details = org.springframework.security.core.userdetails.User
                .withUsername("user").password("p").roles("USER").build();
        Mockito.when(customUserDetailsService.loadUserByUsername(eq("user"))).thenReturn(details);

        User user = User.builder().username("user").roles(Set.of(Role.USER)).enabled(true).build();
        Mockito.when(userRepository.findByUsername(eq("user"))).thenReturn(Optional.of(user));
        Mockito.when(jwtService.isTokenValid(eq(refreshToken), eq(details))).thenReturn(true);
        Mockito.when(jwtService.generateToken(eq("user"), eq(Set.of("USER")))).thenReturn("new-access");

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/refresh")
                        .cookie(new jakarta.servlet.http.Cookie("refresh", refreshToken)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value("new-access"))
                .andExpect(cookie().value("jwt", "new-access"));
    }

    @Test
    @DisplayName("Refresh token ausente retorna 401")
    void refresh_ausente() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.post("/auth/refresh"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("Registro com sucesso retorna 200 e define cookies")
    void register_sucesso() throws Exception {
        var userDto = com.mercearia.pontocerto.dto.UserDTO.builder()
                .id(2L)
                .username("newuser")
                .email("new@x.com")
                .roles(Set.of("USER"))
                .enabled(true)
                .build();

        var customerDto = com.mercearia.pontocerto.dto.CustomerDTO.builder()
                .id(1L)
                .name("Fulano")
                .cpf("12345678901")
                .telefone("31999999999")
                .user(userDto)
                .build();

        Mockito.when(customerService.createCustomer(Mockito.any())).thenReturn(customerDto);
        Mockito.when(jwtService.generateToken(eq("newuser"), eq(Set.of("USER")))).thenReturn("acc2");
        Mockito.when(jwtService.generateRefreshToken(eq("newuser"), eq(Set.of("USER")))).thenReturn("ref2");

        String body = "{" +
                "\"name\":\"Fulano\",\"cpf\":\"12345678901\",\"telefone\":\"31999999999\"," +
                "\"user\":{\"username\":\"newuser\",\"password\":\"Secret123!\",\"email\":\"new@x.com\"}}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(cookie().value("jwt", "acc2"))
                .andExpect(cookie().value("refresh", "ref2"));
    }

    @Test
    @DisplayName("Registro com erro de negócio retorna 400 e mensagem")
    void register_erro() throws Exception {
        Mockito.when(customerService.createCustomer(Mockito.any()))
                .thenThrow(new IllegalArgumentException("Usuário/email já cadastrado"));

        String body = "{\"name\":\"Fulano\",\"cpf\":\"12345678901\",\"telefone\":\"31999999999\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("cadastrado")));
    }

    @Test
    @DisplayName("Verificação de conta com sucesso retorna 200")
    void verify_sucesso() throws Exception {
        com.mercearia.pontocerto.model.VerificationToken vt = new com.mercearia.pontocerto.model.VerificationToken();
        vt.setToken("123456");
        vt.setType(com.mercearia.pontocerto.model.VerificationToken.TokenType.CONFIRMATION);

        com.mercearia.pontocerto.model.User user = com.mercearia.pontocerto.model.User.builder()
                .id(10L).username("user").email("e@x.com").enabled(false).roles(Set.of(com.mercearia.pontocerto.model.Role.USER)).build();
        vt.setUser(user);

        Mockito.when(verificationTokenService.validateAndConsumeToken(eq("123456"), eq(com.mercearia.pontocerto.model.VerificationToken.TokenType.CONFIRMATION)))
                .thenReturn(vt);

        Mockito.when(userRepository.findByEmail(eq("e@x.com"))).thenReturn(Optional.of(user));
        Mockito.when(userRepository.save(Mockito.any())).thenAnswer(inv -> inv.getArgument(0));

        String body = "{\"email\":\"e@x.com\",\"code\":\"123456\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/verify")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("verificada")));
    }

    @Test
    @DisplayName("Esqueci minha senha retorna 200 e tenta envio se usuário existir")
    void forgot_password_envia_email_se_usuario_existe() throws Exception {
        com.mercearia.pontocerto.model.User user = com.mercearia.pontocerto.model.User.builder()
                .id(10L).username("user").email("e@x.com").enabled(true).roles(Set.of(com.mercearia.pontocerto.model.Role.USER)).build();
        Mockito.when(userRepository.findByEmail(eq("e@x.com"))).thenReturn(Optional.of(user));

        com.mercearia.pontocerto.model.VerificationToken vt = new com.mercearia.pontocerto.model.VerificationToken();
        vt.setToken("ABC123");
        vt.setUser(user);
        Mockito.when(verificationTokenService.createToken(eq(user), eq(com.mercearia.pontocerto.model.VerificationToken.TokenType.RESET_PASSWORD), eq(15)))
                .thenReturn(vt);

        String body = "{\"email\":\"e@x.com\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("cadastrado")));
    }

    @Test
    @DisplayName("Reset com senhas divergentes retorna 400")
    void reset_password_mismatch() throws Exception {
        String body = "{\"email\":\"e@x.com\",\"code\":\"111\",\"newPassword\":\"A1a!aaaa\",\"confirmPassword\":\"diferente\"}";

        mockMvc.perform(MockMvcRequestBuilders.post("/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(content().string(org.hamcrest.Matchers.containsString("não conferem")));
    }

    @Test
    @DisplayName("Logout zera cookies e retorna 200")
    void logout_ok() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.post("/auth/logout"))
                .andExpect(status().isOk())
                .andExpect(cookie().value("jwt", ""))
                .andExpect(cookie().value("refresh", ""));
    }

    @Test
    @DisplayName("/auth/me sem autenticação retorna 401")
    void me_nao_autenticado() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    // Testes autenticados estão na classe AuthControllerAuthenticatedTest
}
