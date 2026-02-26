package com.mercearia.pontocerto.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerDTO {

    private Long id;

    private String name;

    private String cpf;

    private String telefone;

    private UserDTO user;

    private List<EnderecoDTO> enderecos;
}
