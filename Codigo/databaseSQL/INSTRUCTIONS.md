# Instruções para Rodar o Banco de Dados Simulado

Siga os passos abaixo para executar um container temporário do banco de dados utilizando o Docker, sem a necessidade de criar uma imagem persistente:

1. **Certifique-se de que o Docker está instalado e em execução em sua máquina.**

2. **Execute todos os comandos em sequência com apenas uma linha:**  
    ```sh
    docker build -t pontocerto-db-temp . && docker run --rm --name mercearia-db-temp -p 3306:3306 pontocerto-db-temp && docker rmi pontocerto-db-temp
    ```
    Esse comando único constrói a imagem temporária, executa o container e, ao final, remove a imagem criada.

2.1. **Ou utilize linha por linha se for utilizar o CMD
    ```sh
    docker run --rm --name mercearia-db-temp -p 3306:3306 pontocerto-db-temp
    ```

    ```sh
    docker build -t pontocerto-db-temp .
    ```

O banco de dados será inicializado automaticamente a partir do arquivo `banco_completo.sql`.

> **Observação:** O container será removido automaticamente ao ser finalizado devido à opção `--rm`. Não se esqueça de deletar a imagem caso deseje subir um novo arquivo .sql
