package com.mercearia.pontocerto.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import lombok.Data;

@Data
public class PromocaoDTO {
    private Long idPromocao;
    //      private String classeProduto;
    private BigDecimal descontoPercentual;
    private LocalDate dataInicio;
    private LocalDate dataFim;
    private Long idProduto;
    private String titulo;
    private String fraseImpacto;
    private boolean status;
}
