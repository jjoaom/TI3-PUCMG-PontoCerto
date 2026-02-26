package com.mercearia.pontocerto.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.EnderecoCreateDTO;
import com.mercearia.pontocerto.dto.EnderecoDTO;
import com.mercearia.pontocerto.model.Customer;
import com.mercearia.pontocerto.model.Endereco;
import com.mercearia.pontocerto.repositories.CustomerRepository;
import com.mercearia.pontocerto.repositories.EnderecoRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EnderecoService {

    @Autowired
    private EnderecoRepository enderecoRepository;

    // Repositório do Cliente injetado
    @Autowired
    private CustomerRepository customerRepository;

    @Transactional
    public EnderecoDTO criarEndereco(EnderecoCreateDTO dto, String username) {
        // 1. Encontra o cliente
        Customer customer = customerRepository.findByUserUsernameWithEnderecos(username)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado para o usuário: " + username));

        // 2. Cria o novo endereço
        Endereco endereco = Endereco.builder()
                .rua(dto.getRua())
                .numero(dto.getNumero())
                .bairro(dto.getBairro())
                .cidade(dto.getCidade())
                .estado(dto.getEstado())
                .cep(dto.getCep())
                .complemento(dto.getComplemento())
                .build();

        // 3. ASSOCIA o endereço ao cliente (Lado 1)
        endereco.setCustomer(customer);

        // 4. ADICIONA O ENDEREÇO À LISTA DO CLIENTE (Lado 2)
        // ESTA LINHA É A CORREÇÃO CRÍTICA
        customer.getEnderecos().add(endereco);

        // 5. Salva o endereço
        // O save do endereço agora vai funcionar
        endereco = enderecoRepository.save(endereco);
        return converterParaDTO(endereco);
    }

    @Transactional(readOnly = true)
    public List<EnderecoDTO> listarTodos() {
        // ATENÇÃO: Este método lista TODOS os endereços do banco,
        // o que pode ser uma falha de segurança.
        return enderecoRepository.findAll()
                .stream()
                .map(endereco -> converterParaDTO(endereco))
                .collect(Collectors.toList());
    }

    @Transactional
    public EnderecoDTO atualizarEndereco(Long id, EnderecoCreateDTO dto, String username) {
        // 1. Encontra o cliente para checagem de posse
        Customer customer = customerRepository.findByUserUsernameWithEnderecos(username)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        // 2. Encontra o endereço pelo ID
        Endereco endereco = enderecoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado"));

        // 3. VERIFICA SE O ENDEREÇO PERTENCE AO CLIENTE LOGADO
        if (endereco.getCustomer() == null || !endereco.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("Acesso negado: Este endereço não pertence ao usuário.");
        }

        // 4. Atualiza os dados
        endereco.setRua(dto.getRua());
        endereco.setNumero(dto.getNumero());
        endereco.setBairro(dto.getBairro());
        endereco.setCidade(dto.getCidade());
        endereco.setEstado(dto.getEstado());
        endereco.setCep(dto.getCep());
        endereco.setComplemento(dto.getComplemento());
        endereco = enderecoRepository.save(endereco);
        return converterParaDTO(endereco);
    }

    @Transactional
    public void deletarEndereco(Long id, String username) {
        // 1. Encontra o cliente
        Customer customer = customerRepository.findByUserUsernameWithEnderecos(username)
                .orElseThrow(() -> new RuntimeException("Cliente não encontrado"));

        // 2. Encontra o endereço pelo ID
        Endereco endereco = enderecoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado"));

        // 3. VERIFICA SE O ENDEREÇO PERTENCE AO CLIENTE LOGADO
        if (endereco.getCustomer() == null || !endereco.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("Acesso negado: Este endereço não pertence ao usuário.");
        }

        // 4. REMOVE O ENDEREÇO DA LISTA DO CLIENTE (Lado 2)
        // ESTA LINHA É A CORREÇÃO CRÍTICA
        customer.getEnderecos().remove(endereco);

        // 5. Deleta o endereço do repositório
        enderecoRepository.delete(endereco);
    }

    @Transactional(readOnly = true)
    public EnderecoDTO buscarPorId(Long id) {
        // ATENÇÃO: Este método permite que qualquer usuário logado
        // veja qualquer endereço se souber o ID.
        Endereco endereco = enderecoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Endereço não encontrado"));
        return converterParaDTO(endereco);
    }

    public EnderecoDTO converterParaDTO(Endereco endereco) {
        return EnderecoDTO.builder()
                .rua(endereco.getRua())
                .numero(endereco.getNumero())
                .bairro(endereco.getBairro())
                .cidade(endereco.getCidade())
                .estado(endereco.getEstado())
                .cep(endereco.getCep())
                .complemento(endereco.getComplemento())
                .build();
    }
}
