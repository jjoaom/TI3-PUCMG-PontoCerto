-- USERS
CREATE TABLE users (
  id BIGINT NOT NULL AUTO_INCREMENT,
  email VARCHAR(255) NOT NULL,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  password VARCHAR(255) NOT NULL,
  pontos INT NOT NULL DEFAULT 0,
  username VARCHAR(255) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_users_email (email),
  UNIQUE KEY uk_users_username (username)
) ENGINE=InnoDB;

-- USER_ROLES
CREATE TABLE user_roles (
  user_id BIGINT NOT NULL,
  role ENUM('ADMIN','USER') NOT NULL,
  PRIMARY KEY (user_id, role),
  CONSTRAINT fk_user_roles_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- CUSTOMERS
CREATE TABLE customers (
  id BIGINT NOT NULL AUTO_INCREMENT,
  cpf CHAR(11) NOT NULL,
  name VARCHAR(255) NOT NULL,
  telefone VARCHAR(15) NOT NULL,
  user_id BIGINT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_customers_cpf (cpf),
  UNIQUE KEY uk_customers_user (user_id),
  CONSTRAINT fk_customers_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- REGRA_PONTUACAO
CREATE TABLE IF NOT EXISTS regra_pontuacao (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  valor_minimo_compra DOUBLE NOT NULL,
  pontos_por_valor INT NOT NULL,
  teto_maximo_pontos INT NOT NULL,
  ativo BOOLEAN NOT NULL,
  data_inicio DATETIME(6) NULL,
  data_fim DATETIME(6) NULL,
  criado_em DATETIME(6) NOT NULL,
  atualizado_em DATETIME(6) NULL
);

-- ENDERECO
CREATE TABLE endereco (
  id BIGINT NOT NULL AUTO_INCREMENT,
  bairro VARCHAR(255) NOT NULL,
  cep CHAR(8) NOT NULL,
  cidade VARCHAR(255) NOT NULL,
  numero VARCHAR(20) NOT NULL,
  rua VARCHAR(255) NOT NULL,
  customer_id BIGINT NULL,
  complemento VARCHAR(255) DEFAULT NULL,
  estado CHAR(2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_endereco_customer (customer_id),
  KEY idx_endereco_cep (cep),
  CONSTRAINT fk_endereco_customer
    FOREIGN KEY (customer_id) REFERENCES customers (id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- PRODUTO
CREATE TABLE produto (
  id BIGINT NOT NULL AUTO_INCREMENT,
  categoria ENUM('ALIMENTOS','AUTOMOTIVO','BEBIDAS','BELEZA','BOMBONIERE','CASA','DECORACAO','DOMESTICOS','FRIOS','LIMPEZA','OUTROS','PAPELARIA','SAUDE','UTILIDADES') DEFAULT NULL,
  codigo_barras BIGINT NOT NULL,
  descricao VARCHAR(255) DEFAULT NULL,
  estoque INT NOT NULL DEFAULT 0,
  nome VARCHAR(255) NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1,
  url_imagem VARCHAR(255) DEFAULT NULL,
  valor_em_pontos INT DEFAULT 0,
  em_evidencia TINYINT(1) DEFAULT 0,
  PRIMARY KEY (id),
  UNIQUE KEY uk_produto_codigo_barras (codigo_barras),
  KEY idx_produto_categoria (categoria),
  KEY idx_produto_status (status)
) ENGINE=InnoDB;

-- CARRINHO
CREATE TABLE carrinho (
  id BIGINT NOT NULL AUTO_INCREMENT,
  data_criacao DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  user_id BIGINT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_carrinho_user (user_id),
  CONSTRAINT fk_carrinho_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- ITEM_CARRINHO
CREATE TABLE item_carrinho (
  id BIGINT NOT NULL AUTO_INCREMENT,
  quantidade INT NOT NULL,
  id_carrinho BIGINT NOT NULL,
  id_produto BIGINT NOT NULL,
  PRIMARY KEY (id),
  KEY idx_item_carrinho_carrinho (id_carrinho),
  KEY idx_item_carrinho_produto (id_produto),
  CONSTRAINT fk_item_carrinho_carrinho
    FOREIGN KEY (id_carrinho) REFERENCES carrinho (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_item_carrinho_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- PEDIDO
CREATE TABLE pedido (
  id BIGINT NOT NULL AUTO_INCREMENT,
  data_pedido DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
  status ENUM('AGUARDANDO_PAGAMENTO','CANCELADO','DISPONIVEL','EM_PREPARACAO','FINALIZADO') DEFAULT NULL,
  valor_total DECIMAL(10,2) DEFAULT NULL,
  user_id BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_pedido_user (user_id),
  KEY idx_pedido_status (status),
  CONSTRAINT fk_pedido_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE SET NULL
) ENGINE=InnoDB;

-- ITEM_PEDIDO
CREATE TABLE item_pedido (
  id BIGINT NOT NULL AUTO_INCREMENT,
  preco_unitario DECIMAL(10,2) DEFAULT NULL,
  quantidade INT NOT NULL,
  id_pedido BIGINT DEFAULT NULL,
  id_produto BIGINT DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_item_pedido_pedido (id_pedido),
  KEY idx_item_pedido_produto (id_produto),
  CONSTRAINT fk_item_pedido_pedido
    FOREIGN KEY (id_pedido) REFERENCES pedido (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE,
  CONSTRAINT fk_item_pedido_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB;

-- PROMOCAO
CREATE TABLE promocao (
  id_promocao BIGINT NOT NULL AUTO_INCREMENT,
  classe_produto VARCHAR(255) DEFAULT NULL,
  data_fim DATE DEFAULT NULL,
  data_inicio DATE DEFAULT NULL,
  desconto_percentual DECIMAL(5,2) DEFAULT NULL,
  frase_impacto VARCHAR(100) DEFAULT NULL,
  status TINYINT(1) NOT NULL DEFAULT 1,
  titulo VARCHAR(255) DEFAULT NULL,
  id_produto BIGINT NOT NULL,
  PRIMARY KEY (id_promocao),
  KEY idx_promocao_produto (id_produto),
  KEY idx_promocao_status (status),
  CONSTRAINT fk_promocao_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- RECEITA
CREATE TABLE receita (
  id_receita BIGINT NOT NULL AUTO_INCREMENT,
  data_criacao DATETIME(6) DEFAULT CURRENT_TIMESTAMP(6),
  titulo VARCHAR(100) NOT NULL,
  id_user BIGINT NOT NULL,
  PRIMARY KEY (id_receita),
  KEY idx_receita_user (id_user),
  CONSTRAINT fk_receita_user
    FOREIGN KEY (id_user) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- RECEITA_PRODUTO
CREATE TABLE receita_produto (
  id_receita_produto BIGINT NOT NULL AUTO_INCREMENT,
  quantidade INT NOT NULL,
  id_produto BIGINT NOT NULL,
  id_receita BIGINT NOT NULL,
  PRIMARY KEY (id_receita_produto),
  KEY idx_receita_produto_produto (id_produto),
  KEY idx_receita_produto_receita (id_receita),
  CONSTRAINT fk_receita_produto_produto
    FOREIGN KEY (id_produto) REFERENCES produto (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_receita_produto_receita
    FOREIGN KEY (id_receita) REFERENCES receita (id_receita)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;

-- VERIFICATION_TOKENS
CREATE TABLE verification_tokens (
  id BIGINT NOT NULL AUTO_INCREMENT,
  expiry_date DATETIME(6) NOT NULL,
  token VARCHAR(255) NOT NULL,
  type ENUM('CONFIRMATION','RESET_PASSWORD') NOT NULL,
  user_id BIGINT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_verification_tokens_token (token),
  UNIQUE KEY uk_verification_tokens_user (user_id),
  CONSTRAINT fk_verification_tokens_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB;
