package com.mercearia.pontocerto.controller;

import com.mercearia.pontocerto.controllers.AuthController;
import com.mercearia.pontocerto.dto.CustomerProfileDTO;
import com.mercearia.pontocerto.model.Customer;
import com.mercearia.pontocerto.model.Role;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.CustomerRepository;
import com.mercearia.pontocerto.repositories.UserRepository;
import com.mercearia.pontocerto.services.CustomUserDetailsService;
import com.mercearia.pontocerto.services.CustomerService;
import com.mercearia.pontocerto.services.EmailService;
import com.mercearia.pontocerto.services.JwtService;
import com.mercearia.pontocerto.services.UserService;
import com.mercearia.pontocerto.services.VerificationTokenService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.mockito.ArgumentMatchers.eq;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(controllers = AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerAuthenticatedTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean private UserRepository userRepository;
    @MockBean private CustomerRepository customerRepository;
    @MockBean private CustomerService customerService;
    @MockBean private JwtService jwtService;
    @MockBean private VerificationTokenService tokenService;
    @MockBean private CustomUserDetailsService customUserDetailsService;
    @MockBean private UserService userService;
    @MockBean private EmailService emailService;
    @MockBean private AuthenticationManager authenticationManager;

    @Test
    @WithMockUser(username = "john", roles = {"USER"})
    @DisplayName("/auth/me retorna perfil do usuário autenticado")
    void me_ok() throws Exception {
        CustomerProfileDTO.UserInfo info = new CustomerProfileDTO.UserInfo(1L, "john", "j@x.com");
        CustomerProfileDTO profile = new CustomerProfileDTO(10L, "Fulano", "12345678901", "31999999999", info, List.of());

        Mockito.when(customerService.getProfileByUsernameWithEnderecos(eq("john"))).thenReturn(profile);

        mockMvc.perform(get("/auth/me"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.username").value("john"));
    }

    @Test
    @WithMockUser(username = "john", roles = {"USER"})
    @DisplayName("/auth/me/id retorna o ID do usuário autenticado")
    void myId_ok() throws Exception {
        User user = User.builder().id(99L).username("john").email("j@x.com").enabled(true).roles(Set.of(Role.USER)).build();
        Mockito.when(userRepository.findByUsername(eq("john"))).thenReturn(Optional.of(user));

        mockMvc.perform(get("/auth/me/id"))
                .andExpect(status().isOk())
                .andExpect(content().string("99"));
    }

    @Test
    @WithMockUser(username = "john", roles = {"USER"})
    @DisplayName("/auth/me/username retorna username escapado")
    void myUsername_escape() throws Exception {
        User user = User.builder().id(10L).username("<b>john</b>").email("j@x.com").enabled(true).roles(Set.of(Role.USER)).build();
        Mockito.when(userRepository.findByUsername(eq("john"))).thenReturn(Optional.of(user));

        mockMvc.perform(get("/auth/me/username"))
                .andExpect(status().isOk())
                .andExpect(content().string("&lt;b&gt;john&lt;/b&gt;"));
    }

    @Test
    @WithMockUser(username = "john", roles = {"USER"})
    @DisplayName("/auth/me/name retorna nome do cliente autenticado")
    void myName_ok() throws Exception {
        Customer customer = Customer.builder()
                .id(10L)
                .name("Fulano")
                .user(User.builder().id(1L).username("john").email("j@x.com").enabled(true).roles(Set.of(Role.USER)).build())
                .build();
        Mockito.when(customerRepository.findByUserUsernameWithEnderecos(eq("john"))).thenReturn(Optional.of(customer));

        mockMvc.perform(get("/auth/me/name"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Fulano"));
    }
}
