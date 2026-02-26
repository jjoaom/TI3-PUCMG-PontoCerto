package com.mercearia.pontocerto.controller;

import com.mercearia.pontocerto.controllers.PedidoController;
import com.mercearia.pontocerto.dto.PedidoDTO;
import com.mercearia.pontocerto.services.PedidoService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.util.List;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc(addFilters = false)
@WebMvcTest(controllers = PedidoController.class)
class PedidoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private PedidoService pedidoService;

    @Test
    @DisplayName("Lista pedidos retorna 200 e JSON")
    void listarPedidos() throws Exception {
        Mockito.when(pedidoService.listarTodos()).thenReturn(List.of(new PedidoDTO()));
        mockMvc.perform(MockMvcRequestBuilders.get("/pedidos").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));
    }
}
