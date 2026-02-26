package com.mercearia.pontocerto.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class EnderecoCreateDTO {

    @NotBlank(message = "Rua é obrigatória")
    @Size(max = 120, message = "A rua pode ter no máximo 120 caracteres")
    private String rua;

    @NotBlank(message = "Número é obrigatório")
    private String numero;

    @NotBlank(message = "Bairro é obrigatório")
    @Size(max = 100, message = "O bairro pode ter no máximo 100 caracteres")
    private String bairro;

    @NotBlank(message = "Cidade é obrigatória")
    @Size(max = 80, message = "A cidade pode ter no máximo 80 caracteres")
    private String cidade;

    @NotBlank(message = "Estado é obrigatório")
    @Size(min = 2, max = 2, message = "Estado deve ser a sigla (ex: MG, SP)")
    private String estado;

    @NotBlank(message = "CEP é obrigatório")
    @Pattern(
        regexp = "\\d{8}",
        message = "O CEP deve conter 8 dígitos"
    )
    private String cep;

    @Size(max = 120, message = "O complemento pode ter até 120 caracteres")
    private String complemento;
}
