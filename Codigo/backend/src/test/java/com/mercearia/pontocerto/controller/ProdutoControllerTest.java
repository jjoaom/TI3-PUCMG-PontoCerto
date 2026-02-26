package com.mercearia.pontocerto.controller;

import com.mercearia.pontocerto.controllers.ProdutoController;
import com.mercearia.pontocerto.model.Produto;
import com.mercearia.pontocerto.services.ProdutoService;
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
@WebMvcTest(controllers = ProdutoController.class)
class ProdutoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProdutoService produtoService;

    @Test
    @DisplayName("Lista produtos retorna 200 e JSON")
    void listarProdutos() throws Exception {
        Mockito.when(produtoService.listarProdutos()).thenReturn(List.of(Produto.builder().id(1L).nome("P").build()));
        mockMvc.perform(MockMvcRequestBuilders.get("/produtos").accept(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_JSON));
    }
}
