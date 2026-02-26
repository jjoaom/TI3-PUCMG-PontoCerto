package com.mercearia.pontocerto.model;  
// Define o pacote onde a classe está localizada. Isso ajuda a organizar o projeto de forma modular.

import jakarta.persistence.*;  
import java.time.LocalDateTime;  
// Importa as anotações e classes necessárias para trabalhar com JPA (persistência de dados)
// e com datas (LocalDateTime é usado para armazenar o momento da publicação do aviso).

@Entity  
// Indica que essa classe é uma entidade JPA, ou seja, será mapeada para uma tabela no banco de dados.

@Table(name = "aviso")  
// Define o nome da tabela no banco que vai representar essa entidade.

public class Aviso {

    @Id  
    // Indica que o atributo 'id' é a chave primária da tabela.

    @GeneratedValue(strategy = GenerationType.IDENTITY)  
    // Faz com que o banco gere o valor do ID automaticamente (geralmente de forma incremental).
    @Column(name = "id_aviso")
    private Long id;

    @Column(nullable = false)  
    // O campo 'titulo' não pode ser nulo no banco de dados.
    private String titulo;

    @Column(nullable = false, columnDefinition = "TEXT")  
    // Define que 'conteudo' também é obrigatório e que será armazenado como um tipo TEXT
    // (útil para textos longos, como mensagens ou descrições).
    private String conteudo;

    @Column(nullable = false)
    private String tipo;
    // Define o tipo do aviso (por exemplo, "importante", "cotidiano", etc.).

    private LocalDateTime dataExpiracao;    
    // Armazena a data e hora em que o aviso expira (se aplicável).


    private LocalDateTime dataPublicacao = LocalDateTime.now();  
    // Armazena a data e hora em que o aviso foi criado.
    // O valor padrão é o momento atual (quando o objeto é instanciado).

    // --------------------------
    // Getters e Setters
    // --------------------------
    // Métodos responsáveis por permitir o acesso e a modificação dos atributos privados.

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getConteudo() {
        return conteudo;
    }

    public void setConteudo(String conteudo) {
        this.conteudo = conteudo;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    public LocalDateTime getDataPublicacao() {
        return dataPublicacao;
    }

    public void setDataPublicacao(LocalDateTime dataPublicacao) {
        this.dataPublicacao = dataPublicacao;
    }

    public LocalDateTime getDataExpiracao() {
        return dataExpiracao;
    }

    public void setDataExpiracao(LocalDateTime dataExpiracao) {
        this.dataExpiracao = dataExpiracao;
    }
}
