package com.mercearia.pontocerto.dto;

import com.mercearia.pontocerto.model.ResgateSolicitacao.StatusResgate;

import lombok.Data;

@Data
public class AtualizarStatusRequestDTO {
    private StatusResgate status;
}
