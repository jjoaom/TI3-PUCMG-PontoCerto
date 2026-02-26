package com.mercearia.pontocerto.dto;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CustomerProfileDTO {
    private Long id;
    private String name;
    private String cpf;
    private String telefone;
    private UserInfo user;
    private List<EnderecoDTO> enderecos;

    @Data
    @AllArgsConstructor
    @NoArgsConstructor
    public static class UserInfo {
        private Long id;
        private String username;
        private String email;
    }

}
