package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.CustomerCreateDTO;
import com.mercearia.pontocerto.dto.CustomerDTO;
import com.mercearia.pontocerto.dto.CustomerProfileDTO;
import com.mercearia.pontocerto.dto.EnderecoDTO;
import com.mercearia.pontocerto.dto.UserDTO;
import com.mercearia.pontocerto.model.Customer;
import com.mercearia.pontocerto.model.Role;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.CustomerRepository;

import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final UserService userService;
    private final EmailService emailService;

    @Transactional(readOnly = true)
    public CustomerProfileDTO getProfileByUsernameWithEnderecos(String username) {
        Customer customer = customerRepository.findByUserUsernameWithEnderecos(username)
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));
        return convertToProfileDTO(customer);
    }

    @Transactional(readOnly = true)
    public List<CustomerDTO> getAllCustomers() {
        List<Customer> customers = customerRepository.findAllWithEnderecos();
        return customers.stream()
                .map(this::convertToSimpleDTO)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CustomerDTO getCustomerById(Long id) {
        Customer customer = customerRepository.findByIdWithEnderecos(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        return convertToSimpleDTO(customer);
    }

    @Transactional
    public CustomerDTO createCustomer(CustomerCreateDTO dto) {
        if (dto == null) {
            throw new IllegalArgumentException("Dados do cliente são obrigatórios.");
        }
        Customer customer = new Customer();
        customer.setName(dto.getName());
        customer.setCpf(dto.getCpf());
        customer.setTelefone(dto.getTelefone());
        // Se vierem dados de usuário no DTO, cria o User e associa ao customer (já habilitado)
        if (dto.getUser() != null) {
            var u = dto.getUser();
            // Se vierem dados de usuário no DTO, checar duplicidade e cria o User e associa ao customer (já habilitado)
            if (userService.existsByUsername(u.getUsername()) || userService.existsByEmail(u.getEmail())) {
                throw new IllegalArgumentException("Usuário/email já cadastrado");
            }
            // cria usuário com role USER e enabled = true (UserService já codifica a senha)
            User created = userService.createUser(u.getUsername(), u.getPassword(), Set.of(Role.USER), u.getEmail());
            customer.setUser(created);

            // envia email de boas-vindas de forma síncrona com retries
            try {
                emailService.sendEmailHtmlSync(created.getEmail(), "Bem-vindo à Mercearia Ponto Certo", "email-welcome",
                        java.util.Map.of("name", customer.getName(), "year", java.time.Year.now().getValue()), 3, 1000);
            } catch (MessagingException mex) {
                log.warn("Falha ao enviar email de boas-vindas para {} após retries: {}", created.getEmail(), mex.getMessage());
            } catch (Exception ex) {
                log.warn("Erro inesperado ao enviar email de boas-vindas: {}", ex.getMessage());
            }
        }

        if (dto.getEnderecos() != null) {
            var enderecos = dto.getEnderecos().stream().map(edto -> {
                var e = new com.mercearia.pontocerto.model.Endereco();
                e.setRua(edto.getRua());
                e.setNumero(edto.getNumero());
                e.setCidade(edto.getCidade());
                e.setEstado(edto.getEstado());
                e.setCep(edto.getCep());
                e.setCustomer(customer);
                return e;
            }).collect(Collectors.toList());
            customer.setEnderecos(enderecos);
        }
        Customer saved = customerRepository.save(customer);
        return convertToSimpleDTO(saved);
    }

    @Transactional
    public void saveCustomer(Customer customer) {
        customerRepository.save(customer);
    }

    @Transactional
    public CustomerDTO updateCustomer(Long id, CustomerDTO dto) {
        Customer customer = customerRepository.findByIdWithEnderecos(id)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado com o ID: " + id));

        customer.setName(dto.getName());
        customer.setCpf(dto.getCpf());
        customer.setTelefone(dto.getTelefone());
        // Lógica para atualizar endereços e usuário pode ser adicionada aqui se necessário

        Customer updatedCustomer = customerRepository.save(customer);
        return convertToSimpleDTO(updatedCustomer); // Reutilize seu método de conversão
    }

    @Transactional(readOnly = true)
    public CustomerDTO getCustomerByCpf(String cpf) {
        Customer customer = customerRepository.findByCpfWithEnderecos(cpf)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado com o CPF: " + cpf));
        return convertToSimpleDTO(customer);
    }

    @Transactional
    public boolean deleteCustomerById(Long id) {
        if (customerRepository.existsById(id)) {
            customerRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Transactional(readOnly = true)
    public CustomerDTO findByName(String name) {
        Customer customer = customerRepository.findByName(name)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));
        return convertToSimpleDTO(customer);
    }

    private CustomerProfileDTO convertToProfileDTO(Customer customer) {
        var user = customer.getUser();
        var userInfo = new CustomerProfileDTO.UserInfo(user.getId(), user.getUsername(), user.getEmail());

        List<EnderecoDTO> enderecos = customer.getEnderecos().stream()
                .map(e -> new EnderecoDTO(
                e.getRua(), e.getNumero(), e.getBairro(), e.getCidade(), e.getEstado(), e.getCep(), e.getComplemento()))
                .toList();

        return new CustomerProfileDTO(
                customer.getId(),
                customer.getName(),
                customer.getCpf(),
                customer.getTelefone(),
                userInfo,
                enderecos);
    }

    private CustomerDTO convertToSimpleDTO(Customer customer) {
        if (customer == null) {
            return null;
        }

        UserDTO userDTO = null;
        if (customer.getUser() != null) {
            var user = customer.getUser();
            userDTO = UserDTO.builder()
                    .id(user.getId())
                    .username(user.getUsername())
                    .email(user.getEmail())
                    .enabled(user.getEnabled())
                    .roles(user.getRoles().stream().map(Enum::name).collect(Collectors.toSet()))
                    .build();
        }

        List<EnderecoDTO> enderecosDTO = customer.getEnderecos().stream()
                .map(e -> EnderecoDTO.builder()
                .rua(e.getRua())
                .numero(e.getNumero())
                .bairro(e.getBairro())
                .cidade(e.getCidade())
                .estado(e.getEstado())
                .cep(e.getCep())
                .complemento(e.getComplemento())
                .build())
                .collect(Collectors.toList());

        return CustomerDTO.builder()
                .id(customer.getId())
                .name(customer.getName())
                .cpf(customer.getCpf())
                .telefone(customer.getTelefone())
                .user(userDTO)
                .enderecos(enderecosDTO)
                .build();
    }
}
