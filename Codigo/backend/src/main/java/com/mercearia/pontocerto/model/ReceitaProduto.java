package com.mercearia.pontocerto.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "receita_produto")
public class ReceitaProduto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idReceitaProduto;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_receita", nullable = false)
    private Receita receita;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "id_produto", nullable = false)
    private Produto produto;

    @Column(nullable = false)
    private int quantidade;
}
