package com.mercearia.pontocerto.model;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "regra_pontuacao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegraPontuacao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Double valorMinimoCompra;

    @Column(nullable = false)
    private Integer pontosPorValor;

    @Column(nullable = false)
    private Integer tetoMaximoPontos;

    @Column(nullable = false)
    private Boolean ativo;

    private LocalDateTime dataInicio;

    private LocalDateTime dataFim;

    @Column(nullable = false)
    private LocalDateTime criadoEm;

    private LocalDateTime atualizadoEm;

    @PrePersist
    protected void onCreate() {
        criadoEm = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        atualizadoEm = LocalDateTime.now();
    }
}
