package com.mercearia.pontocerto.services;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.mercearia.pontocerto.dto.ItemPedidoCreateDTO;
import com.mercearia.pontocerto.dto.ItemPedidoDTO;
import com.mercearia.pontocerto.dto.PedidoCreateDTO;
import com.mercearia.pontocerto.dto.PedidoDTO;
import com.mercearia.pontocerto.model.ItemPedido;
import com.mercearia.pontocerto.model.Pedido;
import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.model.User;
import com.mercearia.pontocerto.repositories.ItemPedidoRepository;
import com.mercearia.pontocerto.repositories.PedidoRepository;
import com.mercearia.pontocerto.repositories.ProdutoRepository;
import com.mercearia.pontocerto.repositories.UserRepository;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ItemPedidoRepository itemPedidoRepository;

    @Autowired
    private ProdutoRepository produtoRepository;

    @Autowired
    private UserRepository userRepository;

    // Criar novo pedido
    @Transactional
    public PedidoDTO criarPedido(PedidoCreateDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado"));

        Pedido pedido = Pedido.builder()
                .user(user)
                .formaPagamento(dto.getFormaPagamento() != null ? dto.getFormaPagamento() : Pedido.FormaPagamento.DINHEIRO)
                .metodoEntrega(dto.getMetodoEntrega() != null ? dto.getMetodoEntrega() : Pedido.MetodoEntrega.RETIRADA_LOJA)
                .build();

        pedido = pedidoRepository.save(pedido);

        BigDecimal total = BigDecimal.ZERO;

        for (ItemPedidoCreateDTO itemDto : dto.getItens()) {
            Produto produto = produtoRepository.findById(itemDto.getProdutoId())
                    .orElseThrow(() -> new RuntimeException("Produto não encontrado"));

            ItemPedido item = ItemPedido.builder()
                    .pedido(pedido)
                    .produto(produto)
                    .quantidade(itemDto.getQuantidade())
                    .precoUnitario(produto.getPreco())
                    .build();

            total = total.add(produto.getPreco().multiply(BigDecimal.valueOf(itemDto.getQuantidade())));
            itemPedidoRepository.save(item);
        }

        pedido.setValorTotal(total);
        pedidoRepository.save(pedido);

        return converterParaDTO(pedido);
    }

    // Buscar pedido por ID
    public PedidoDTO buscarPorId(Long id) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));
        return converterParaDTO(pedido);
    }

    // Listar todos os pedidos
    @Transactional(readOnly = true)
    public List<PedidoDTO> listarTodos() {
        return pedidoRepository.findAll()
                .stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
    }

    // Atualizar status
    @Transactional
    public PedidoDTO atualizarStatus(Long id, Pedido.StatusPedido novoStatus) {
        Pedido pedido = pedidoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pedido não encontrado"));

        pedido.setStatus(novoStatus);
        pedidoRepository.save(pedido);

        return converterParaDTO(pedido);
    }

    // Deletar pedido
    @Transactional
    public void deletar(Long id) {
        pedidoRepository.deleteById(id);
    }

    // Converter Pedido -> PedidoDTO
    private PedidoDTO converterParaDTO(Pedido pedido) {
        PedidoDTO dto = new PedidoDTO(pedido);

        dto.setId(pedido.getId());
        //dto.setUserId(pedido.getUser() != null ? pedido.getUser().getId() : null);
        dto.setNomeUsuario(pedido.getUser() != null ? pedido.getUser().getUsername() : null);
        dto.setDataPedido(pedido.getDataPedido());
        dto.setStatus(pedido.getStatus());
        dto.setFormaPagamento(pedido.getFormaPagamento());
        dto.setMetodoEntrega(pedido.getMetodoEntrega());
        dto.setValorTotal(pedido.getValorTotal());


        if (pedido.getItens() != null && !pedido.getItens().isEmpty()) {
            List<ItemPedidoDTO> itensDTO = pedido.getItens().stream().map(item -> {
                ItemPedidoDTO itemDTO = new ItemPedidoDTO();
                itemDTO.setId(item.getId());
                itemDTO.setProdutoId(item.getProduto() != null ? item.getProduto().getId() : null);
                itemDTO.setNomeProduto(item.getProduto() != null ? item.getProduto().getNome() : null);
                itemDTO.setQuantidade(item.getQuantidade());
                itemDTO.setPrecoUnitario(item.getPrecoUnitario());
                return itemDTO;
            }).toList();

            dto.setItens(itensDTO);
        } else {
            dto.setItens(new ArrayList<>());
        }

        return dto;
    }

    // Listar pedidos de um usuário específico
    @Transactional(readOnly = true)
    public List<PedidoDTO> listarPedidosPorUsuario(Long userId) {
        List<Pedido> pedidos = pedidoRepository.findByUserId(userId);
        return pedidos.stream()
                .map(this::converterParaDTO)
                .collect(Collectors.toList());
    }
}
