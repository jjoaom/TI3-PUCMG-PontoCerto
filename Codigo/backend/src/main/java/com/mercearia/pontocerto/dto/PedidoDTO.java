package com.mercearia.pontocerto.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import com.mercearia.pontocerto.model.Pedido;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class PedidoDTO {
    private Long id;
    private BigDecimal valorTotal;
    private LocalDateTime dataPedido;
    private String nomeUsuario;
    private Pedido.StatusPedido status;         
    private Pedido.FormaPagamento formaPagamento;
    private Pedido.MetodoEntrega metodoEntrega;  
    private List<ItemPedidoDTO> itens;            

    public PedidoDTO(Pedido pedido) {
        this.id = pedido.getId();
        this.valorTotal = pedido.getValorTotal();
        this.dataPedido = pedido.getDataPedido();
        this.nomeUsuario = pedido.getUser().getUsername();
        this.status = pedido.getStatus();
        this.formaPagamento = pedido.getFormaPagamento();
        this.metodoEntrega = pedido.getMetodoEntrega();
    }
}
