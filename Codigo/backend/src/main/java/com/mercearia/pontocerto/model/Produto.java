package com.mercearia.pontocerto.model;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "produto")
public class Produto {
    public enum CategoriaProduto {
        LIMPEZA,
        FRIOS,
        ALIMENTOS,
        BEBIDAS,
        CASA,
        DECORACAO,
        BELEZA,
        SAÚDE,
        AUTOMOTIVO,
        UTILIDADES,
        DOMESTICOS,
        PAPELARIA,
        BOMBONIERE,
        OUTROS

    }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id; //id do produto em si

    @Column(nullable = false,unique = true)
    private Long codigoBarras;

    @Column(nullable = false)
    private String nome;//nome do produto

    @Column()
    private String descricao ;

    @Column (precision = 10, scale = 2, nullable = false)
    private BigDecimal  preco; // o valor a ser cobrado 

    @Column(nullable = false)
    @Builder.Default
    private int estoque = 0; //quantidade do item em estoque
    
    @Enumerated(EnumType.STRING)
    private CategoriaProduto categoria;
    
    @Column(nullable = false)
    @Builder.Default
    private Boolean status = true; // se esta ativo ou inativo no sentido de disponibilidade em função do estoque
    @Column()
    private String urlImagem;  // adicionar a url da imagem 

    @Column()
    private Integer valorEmPontos = 0;

    @Column()
    private Boolean emEvidencia  = false;
}
