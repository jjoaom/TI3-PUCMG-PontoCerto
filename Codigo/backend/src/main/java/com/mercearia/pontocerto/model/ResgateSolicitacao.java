package com.mercearia.pontocerto.model;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "resgate_solicitacoes")
public class ResgateSolicitacao {

    public enum StatusResgate {
        PENDENTE,
        APROVADO,
        ENTREGUE,
        CANCELADO
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

   
    @ManyToOne(optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

  
    @ManyToOne(optional = false)
    @JoinColumn(name = "produto_id", nullable = false)
    private Produto produto;

    
    @Column(nullable = false)
    private Integer pontosTotais;

    // Código único de retirada
    @Column(nullable = false, unique = true, length = 20)
    private String codigoRetirada;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatusResgate status = StatusResgate.PENDENTE;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime criadoEm;

    @UpdateTimestamp
    private LocalDateTime atualizadoEm;

    // Data exata em que o cliente retirou o produto (quando status = ENTREGUE)
    @Column()
    private LocalDateTime dataResgate;
}
