package com.mercearia.pontocerto.model;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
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
@Table(name = "pedido")
public class Pedido {

    public enum StatusPedido {
        AGUARDANDO_PAGAMENTO,
        EM_PREPARACAO,
        DISPONIVEL,
        FINALIZADO,
        CANCELADO
    }

    public enum FormaPagamento {
        DINHEIRO,
        CARTAO_CREDITO,
        CARTAO_DEBITO,
        PIX,
        BOLETO
    }

    public enum MetodoEntrega {
        RETIRADA_LOJA,
        ENTREGA_DOMICILIO,
        DELIVERY
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @Builder.Default
    @Column(nullable = false)
    private LocalDateTime dataPedido = LocalDateTime.now();

    @Builder.Default
    @Enumerated(EnumType.STRING)
    private StatusPedido status = StatusPedido.EM_PREPARACAO;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private FormaPagamento formaPagamento = FormaPagamento.DINHEIRO; // valor default

    @Enumerated(EnumType.STRING)
    @Builder.Default
    private MetodoEntrega metodoEntrega = MetodoEntrega.RETIRADA_LOJA; // valor default

    @Column(precision = 10, scale = 2)
    private BigDecimal valorTotal;

    @OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL)
    private List<ItemPedido> itens;
}
