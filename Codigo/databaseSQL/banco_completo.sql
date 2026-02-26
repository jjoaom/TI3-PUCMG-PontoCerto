

SET NAMES utf8mb4;
SET @OLD_SQL_MODE=@@SQL_MODE;
SET SQL_MODE
='STRICT_ALL_TABLES';
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS;
SET FOREIGN_KEY_CHECKS
=0;

START TRANSACTION;

DROP DATABASE IF EXISTS pontocerto;
CREATE DATABASE pontocerto
CHARACTER
SET utf8mb4
COLLATE utf8mb4_0900_ai_ci;
USE pontocerto;

-- USERS
DROP TABLE IF EXISTS users;
CREATE TABLE users
(
  id BIGINT NOT NULL
  AUTO_INCREMENT,
  email VARCHAR
  (255) NOT NULL,
  enabled TINYINT
  (1) NOT NULL DEFAULT 1,
  password VARCHAR
  (255) NOT NULL,
  pontos INT NOT NULL DEFAULT 0,
  username VARCHAR
  (255) NOT NULL,
  PRIMARY KEY
  (id),
  UNIQUE KEY uk_users_email
  (email),
  UNIQUE KEY uk_users_username
  (username)
) ENGINE=InnoDB;

  -- USER_ROLES
  DROP TABLE IF EXISTS user_roles;
  CREATE TABLE user_roles (
  user_id BIGINT NOT NULL,
  role ENUM('ADMIN','USER') NOT NULL,
  PRIMARY KEY
  (user_id, role),
  CONSTRAINT fk_user_roles_user
    FOREIGN KEY
  (user_id) REFERENCES users
  (id)
    ON
  UPDATE CASCADE ON
  DELETE CASCADE
) ENGINE=InnoDB;

  -- CUSTOMERS
  DROP TABLE IF EXISTS customers;
  CREATE TABLE customers
  (
    id BIGINT NOT NULL
    AUTO_INCREMENT,
  cpf CHAR
    (11) NOT NULL,
  name VARCHAR
    (255) NOT NULL,
  telefone VARCHAR
    (15) NOT NULL,
  user_id BIGINT NULL,
  PRIMARY KEY
    (id),
  UNIQUE KEY uk_customers_cpf
    (cpf),
  UNIQUE KEY uk_customers_user
    (user_id),
  CONSTRAINT fk_customers_user
    FOREIGN KEY
    (user_id) REFERENCES users
    (id)
    ON
    UPDATE CASCADE ON DELETE SET NULL
    ) ENGINE=InnoDB;
    -- regra pontuação
    CREATE TABLE
    IF NOT EXISTS regra_pontuacao
    (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    valor_minimo_compra DOUBLE NOT NULL,
    pontos_por_valor INT NOT NULL,
    teto_maximo_pontos INT NOT NULL,
    ativo BOOLEAN NOT NULL,
    data_inicio DATETIME
    (6) NULL,
    data_fim DATETIME
    (6) NULL,
    criado_em DATETIME
    (6) NOT NULL,
    atualizado_em DATETIME
    (6) NULL
);

    -- ENDERECO
    DROP TABLE IF EXISTS endereco;
    CREATE TABLE endereco
    (
      id BIGINT NOT NULL
      AUTO_INCREMENT,
  bairro VARCHAR
      (255) NOT NULL,
  cep CHAR
      (8) NOT NULL,
  cidade VARCHAR
      (255) NOT NULL,
  numero VARCHAR
      (20) NOT NULL,
  rua VARCHAR
      (255) NOT NULL,
  customer_id BIGINT NULL,
  complemento VARCHAR
      (255) DEFAULT NULL,
  estado CHAR
      (2) NOT NULL,
  PRIMARY KEY
      (id),
  KEY idx_endereco_customer
      (customer_id),
  KEY idx_endereco_cep
      (cep),
  CONSTRAINT fk_endereco_customer
    FOREIGN KEY
      (customer_id) REFERENCES customers
      (id)
    ON
      UPDATE CASCADE ON DELETE SET NULL
      ) ENGINE=InnoDB;

      -- PRODUTO
      DROP TABLE IF EXISTS produto;
      CREATE TABLE produto
      (
        id BIGINT NOT NULL
        AUTO_INCREMENT,
  categoria ENUM
        ('ALIMENTOS','AUTOMOTIVO','BEBIDAS','BELEZA','BOMBONIERE','CASA','DECORACAO','DOMESTICOS','FRIOS','LIMPEZA','OUTROS','PAPELARIA','SAUDE','UTILIDADES') DEFAULT NULL,
  codigo_barras BIGINT NOT NULL,
  descricao VARCHAR
        (255) DEFAULT NULL,
  estoque INT NOT NULL DEFAULT 0,
  nome VARCHAR
        (255) NOT NULL,
  preco DECIMAL
        (10,2) NOT NULL,
  status TINYINT
        (1) NOT NULL DEFAULT 1,
  url_imagem VARCHAR
        (255) DEFAULT NULL,
  valor_em_pontos INT DEFAULT 0,
  em_evidencia TINYINT
        (1) DEFAULT 0,
  PRIMARY KEY
        (id),
  UNIQUE KEY uk_produto_codigo_barras
        (codigo_barras),
  KEY idx_produto_categoria
        (categoria),
  KEY idx_produto_status
        (status)
) ENGINE=InnoDB;


        -- CARRINHO
        DROP TABLE IF EXISTS carrinho;
        CREATE TABLE carrinho
        (
          id BIGINT NOT NULL
          AUTO_INCREMENT,
  data_criacao DATETIME
          (6) DEFAULT CURRENT_TIMESTAMP
          (6),
  user_id BIGINT NOT NULL,
  PRIMARY KEY
          (id),
  UNIQUE KEY uk_carrinho_user
          (user_id),
  CONSTRAINT fk_carrinho_user
    FOREIGN KEY
          (user_id) REFERENCES users
          (id)
    ON
          UPDATE CASCADE ON
          DELETE CASCADE
) ENGINE=InnoDB;

          -- ITEM_CARRINHO
          DROP TABLE IF EXISTS item_carrinho;
          CREATE TABLE item_carrinho
          (
            id BIGINT NOT NULL
            AUTO_INCREMENT,
  quantidade INT NOT NULL,
  id_carrinho BIGINT NOT NULL,
  id_produto BIGINT NOT NULL,
  PRIMARY KEY
            (id),
  KEY idx_item_carrinho_carrinho
            (id_carrinho),
  KEY idx_item_carrinho_produto
            (id_produto),
  CONSTRAINT fk_item_carrinho_carrinho
    FOREIGN KEY
            (id_carrinho) REFERENCES carrinho
            (id)
    ON
            UPDATE CASCADE ON
            DELETE CASCADE,
  CONSTRAINT fk_item_carrinho_produto
    FOREIGN KEY
            (id_produto) REFERENCES produto
            (id)
    ON
            UPDATE CASCADE ON
            DELETE RESTRICT
) ENGINE=InnoDB;

            -- PEDIDO
            DROP TABLE IF EXISTS pedido;
            CREATE TABLE pedido
            (
              id BIGINT NOT NULL
              AUTO_INCREMENT,
  data_pedido DATETIME
              (6) NOT NULL DEFAULT CURRENT_TIMESTAMP
              (6),
  status ENUM
              ('AGUARDANDO_PAGAMENTO','CANCELADO','DISPONIVEL','EM_PREPARACAO','FINALIZADO') DEFAULT NULL,
  valor_total DECIMAL
              (10,2) DEFAULT NULL,
  user_id BIGINT DEFAULT NULL,
  PRIMARY KEY
              (id),
  KEY idx_pedido_user
              (user_id),
  KEY idx_pedido_status
              (status),
  CONSTRAINT fk_pedido_user
    FOREIGN KEY
              (user_id) REFERENCES users
              (id)
    ON
              UPDATE CASCADE ON DELETE SET NULL
              ) ENGINE=InnoDB;

              -- ITEM_PEDIDO
              DROP TABLE IF EXISTS item_pedido;
              CREATE TABLE item_pedido
              (
                id BIGINT NOT NULL
                AUTO_INCREMENT,
  preco_unitario DECIMAL
                (10,2) DEFAULT NULL,
  quantidade INT NOT NULL,
  id_pedido BIGINT DEFAULT NULL,
  id_produto BIGINT DEFAULT NULL,
  PRIMARY KEY
                (id),
  KEY idx_item_pedido_pedido
                (id_pedido),
  KEY idx_item_pedido_produto
                (id_produto),
  CONSTRAINT fk_item_pedido_pedido
    FOREIGN KEY
                (id_pedido) REFERENCES pedido
                (id)
    ON
                UPDATE CASCADE ON
                DELETE CASCADE,
  CONSTRAINT fk_item_pedido_produto
    FOREIGN KEY
                (id_produto) REFERENCES produto
                (id)
    ON
                UPDATE CASCADE ON
                DELETE RESTRICT
) ENGINE=InnoDB;

                -- PROMOCAO
                DROP TABLE IF EXISTS promocao;
                CREATE TABLE promocao
                (
                  id_promocao BIGINT NOT NULL
                  AUTO_INCREMENT,
  classe_produto VARCHAR
                  (255) DEFAULT NULL,
  data_fim DATE DEFAULT NULL,
  data_inicio DATE DEFAULT NULL,
  desconto_percentual DECIMAL
                  (5,2) DEFAULT NULL,
  frase_impacto VARCHAR
                  (100) DEFAULT NULL,
  status TINYINT
                  (1) NOT NULL DEFAULT 1,
  titulo VARCHAR
                  (255) DEFAULT NULL,
  id_produto BIGINT NOT NULL,
  PRIMARY KEY
                  (id_promocao),
  KEY idx_promocao_produto
                  (id_produto),
  KEY idx_promocao_status
                  (status),
  CONSTRAINT fk_promocao_produto
    FOREIGN KEY
                  (id_produto) REFERENCES produto
                  (id)
    ON
                  UPDATE CASCADE ON
                  DELETE CASCADE
) ENGINE=InnoDB;

                  -- RECEITA
                  DROP TABLE IF EXISTS receita;
                  CREATE TABLE receita
                  (
                    id_receita BIGINT NOT NULL
                    AUTO_INCREMENT,
  data_criacao DATETIME
                    (6) DEFAULT CURRENT_TIMESTAMP
                    (6),
  titulo VARCHAR
                    (100) NOT NULL,
  id_user BIGINT NOT NULL,
  PRIMARY KEY
                    (id_receita),
  KEY idx_receita_user
                    (id_user),
  CONSTRAINT fk_receita_user
    FOREIGN KEY
                    (id_user) REFERENCES users
                    (id)
    ON
                    UPDATE CASCADE ON
                    DELETE CASCADE
) ENGINE=InnoDB;

                    -- RECEITA_PRODUTO
                    DROP TABLE IF EXISTS receita_produto;
                    CREATE TABLE receita_produto
                    (
                      id_receita_produto BIGINT NOT NULL
                      AUTO_INCREMENT,
  quantidade INT NOT NULL,
  id_produto BIGINT NOT NULL,
  id_receita BIGINT NOT NULL,
  PRIMARY KEY
                      (id_receita_produto),
  KEY idx_receita_produto_produto
                      (id_produto),
  KEY idx_receita_produto_receita
                      (id_receita),
  CONSTRAINT fk_receita_produto_produto
    FOREIGN KEY
                      (id_produto) REFERENCES produto
                      (id)
    ON
                      UPDATE CASCADE ON
                      DELETE RESTRICT,
  CONSTRAINT fk_receita_produto_receita
    FOREIGN KEY
                      (id_receita) REFERENCES receita
                      (id_receita)
    ON
                      UPDATE CASCADE ON
                      DELETE CASCADE
) ENGINE=InnoDB;

                      -- VERIFICATION_TOKENS
                      DROP TABLE IF EXISTS verification_tokens;
                      CREATE TABLE verification_tokens
                      (
                        id BIGINT NOT NULL
                        AUTO_INCREMENT,
  expiry_date DATETIME
                        (6) NOT NULL,
  token VARCHAR
                        (255) NOT NULL,
  type ENUM
                        ('CONFIRMATION','RESET_PASSWORD') NOT NULL,
  user_id BIGINT NOT NULL,
  PRIMARY KEY
                        (id),
  UNIQUE KEY uk_verification_tokens_token
                        (token),
  UNIQUE KEY uk_verification_tokens_user
                        (user_id),
  CONSTRAINT fk_verification_tokens_user
    FOREIGN KEY
                        (user_id) REFERENCES users
                        (id)
    ON
                        UPDATE CASCADE ON
                        DELETE CASCADE
) ENGINE=InnoDB;

                        -- Seed data (batched inserts, FK order respected)

                        INSERT INTO users
                          (id, email, enabled, password, username, pontos)
                        VALUES
                          (1, 'febaron973@etenx.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'febaron973@etenx.com', 5),
                          (2, 'joao@example.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'joao@example.com', 5),
                          (3, 'gehej75103@mv6a.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'gehej75103@mv6a.com', 5),
                          (4, 'teste@gmail.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'teste@gmail.com', 6),
                          (6, 'adminCerto@test.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'adminCerto', 1),
                          (7, 'yoxivef115@auslank.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'yoxivef115@auslank.com', 1),
                          (8, 'teste234@auslank.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'teste234@auslank.com', 1),
                          (10, 'etewasd34@auslank.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'etewasd34@auslank.com', 1),
                          (11, '3745846d34@auslank.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', '3745846d34@auslank.com', 1),
                          (12, 'becalot156@protonza.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'becalot156@protonza.com', 1),
                          (13, 'recice4206@rograc.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'recice4206@rograc.com', 1),
                          (14, 'hecoke5794@hiepth.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'hecoke5794@hiepth.com', 1),
                          (15, 'mijene8273@rograc.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'mijene8273@rograc.com', 1),
                          (16, 'maria.silva@email.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'mariasilva', 0),
                          (17, 'carlos.souza@email.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'carlossouza', 0);


                        INSERT INTO user_roles
                          (user_id, role)
                        VALUES
                          (1, 'USER'),
                          (2, 'USER'),
                          (3, 'USER'),
                          (4, 'USER'),
                          (6, 'ADMIN'),
                          (7, 'USER'),
                          (8, 'USER'),
                          (10, 'USER'),
                          (11, 'USER'),
                          (12, 'USER'),
                          (13, 'USER'),
                          (14, 'USER'),
                          (15, 'USER'),
                          (16, 'USER'),
                          (17, 'USER');

                        INSERT INTO customers
                          (id, cpf, name, telefone, user_id)
                        VALUES
                          (1, '42325376457', 'febaron973', '24234234343', 1),
                          (2, '12345678900', 'João', '31999999999', 2),
                          (3, '42423423423', 'gehej75103', '23542352353', 3),
                          (4, '23523423423', 'teste', '35424234234', 4),
                          (6, '45268670978', 'yoxivef115@auslank.com', '42142112342', 7),
                          (7, '12312412312', 'yoxivef115', '12312441324', 8),
                          (9, '34745856957', 'tesas', '23523534634', 10),
                          (10, '36457856957', 'tesas', '23523534634', 11),
                          (11, '37778887575', 'becalot156', '23463463456', 12),
                          (12, '32322678999', 'recice4206', '23463463456', 13),
                          (13, '40004563532', 'hecoke5794', '32785696790', 14),
                          (14, '40004234532', '2634745', '65475698679', 15),
                          (15, '11122233344', 'Maria Silva', '31988887777', 16),
                          (16, '55566677788', 'Carlos Souza', '21999998888', 17);

                        INSERT INTO endereco
                          (id, bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
                        VALUES
                          (1, 'São Silvano', '29703177', 'Colatina', '13', 'Rua Antônio Wady Jarjura', 1, NULL, 'ES'),
                          (2, 'Centro', '30140071', 'Belo Horizonte', '123', 'Rua Teste', 2, NULL, 'MG'),
                          (3, 'Matapoã', '49008324', 'Aracaju', '13', 'Estrada Domingos Sávio Vieira', 3, NULL, 'SE'),
                          (4, 'Paulicéia', '13424030', 'Piracicaba', '0', 'Rua Dona Virginia Zaia', 4, NULL, 'SP'),
                          (5, 'Dois Carneiros', '54280780', 'Jaboatão dos Guararapes', '13', '2ª Travessa do Pacheco', 6, '', 'PE'),
                          (6, 'Centro', '30140071', 'Belo Horizonte', '456', 'Rua das Flores', 15, 'Apto 101', 'MG'),
                          (7, 'Copacabana', '22041001', 'Rio de Janeiro', '789', 'Av. Atlântica', 16, NULL, 'RJ');



                        INSERT INTO carrinho
                          (id, data_criacao, user_id)
                        VALUES
                          (2, NOW(6), 16),
                          (3, NOW(6), 17);

                        INSERT INTO item_carrinho
                          (id, quantidade, id_carrinho, id_produto)
                        VALUES
                          (1, 2, 2, 3),
                          (2, 1, 2, 4),
                          (3, 3, 3, 3);

                        INSERT INTO pedido
                          (id, data_pedido, status, valor_total, user_id)
                        VALUES
                          (1, NOW(6), 'FINALIZADO', 58.30, 16),
                          (2, NOW(6), 'AGUARDANDO_PAGAMENTO', 25.90, 17);

                        INSERT INTO item_pedido
                          (id, preco_unitario, quantidade, id_pedido, id_produto)
                        VALUES
                          (1, 25.90, 2, 1, 3),
                          (2, 7.50, 1, 1, 4),
                          (3, 25.90, 1, 2, 3);

                        INSERT INTO promocao
                          (id_promocao, classe_produto, data_fim, data_inicio, desconto_percentual, frase_impacto, status, titulo, id_produto)
                        VALUES
                          (1, 'ALIMENTOS', '2025-12-31', '2025-10-01', 10.00, 'Desconto especial!', 1, 'Promoção de Arroz', 3);

                        INSERT INTO receita
                          (id_receita, data_criacao, titulo, id_user)
                        VALUES
                          (1, NOW(6), 'Arroz de Forno', 16);

                        INSERT INTO receita_produto
                          (id_receita_produto, quantidade, id_produto, id_receita)
                        VALUES
                          (1, 1, 3, 1);

                        INSERT INTO regra_pontuacao
                          (
                          valor_minimo_compra,
                          pontos_por_valor,
                          teto_maximo_pontos,
                          ativo,
                          data_inicio,
                          data_fim,
                          criado_em,
                          atualizado_em
                          )
                        VALUES
                          (50.00, 1, 10, TRUE, '2025-01-01 00:00:00', NULL, NOW(), NULL);



                        COMMIT;

                        SET FOREIGN_KEY_CHECKS
                        =@OLD_FOREIGN_KEY_CHECKS;
                        SET SQL_MODE
                        =@OLD_SQL_MODE;
