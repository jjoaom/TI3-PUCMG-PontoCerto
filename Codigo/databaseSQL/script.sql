-- MySQL Workbench Forward Engineering
SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0;
SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0;
SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';

-- -----------------------------------------------------
-- Schema mydb
-- -----------------------------------------------------
CREATE SCHEMA IF NOT EXISTS `mydb` DEFAULT CHARACTER SET utf8 ;
USE `mydb` ;

-- -----------------------------------------------------
-- Table user
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`user` (
  `id_user` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(45) NOT NULL,
  `email` VARCHAR(45) NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `telefone` VARCHAR(20) NULL,
  `tipo_usuario` ENUM('cliente', 'admin') NULL DEFAULT 'cliente',
  `cpf` VARCHAR(11) NULL,
  PRIMARY KEY (`id_user`),
  UNIQUE INDEX `email_UNIQUE` (`email` ASC)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table produto
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`produto` (
  `id_produto` INT NOT NULL AUTO_INCREMENT,
  `nome` VARCHAR(45) NOT NULL,
  `descricao` VARCHAR(100) NULL,
  `preco` DECIMAL(10,2) NOT NULL,
  `estoque` INT NOT NULL DEFAULT 0,
  `categoria` VARCHAR(50) NULL,
  `status` ENUM('ativo', 'inativo') NULL DEFAULT 'ativo',
  `url_imagem` VARCHAR(255) NULL,
  `valor_em_pontos` INT DEFAULT 0,
  `em_evidencia` TINYINT(1) DEFAULT 0,
  PRIMARY KEY (`id_produto`)
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table promocao
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`promocao` (
  `id_promocao` INT NOT NULL AUTO_INCREMENT,
  `classeProduto` VARCHAR(255) NOT NULL,
  `desconto_percentual` DECIMAL(5,2) NOT NULL,
  `data_inicio` DATE NOT NULL,
  `data_fim` DATE NOT NULL,
  `id_produto` INT NOT NULL,
  `titulo` VARCHAR(255) NOT NULL,
  `fraseImpacto` VARCHAR(45) NOT NULL,
  `status` TINYINT NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_promocao`),
  INDEX `fk_promo_produto_idx` (`id_produto` ASC),
  CONSTRAINT `fk_promo_produto`
    FOREIGN KEY (`id_produto`)
    REFERENCES `produto` (`id_produto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table endereco
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`endereco` (
  `id_endereco` INT NOT NULL AUTO_INCREMENT,
  `id_usuario` INT NOT NULL,
  `cep` VARCHAR(9) NOT NULL,
  `logradouro` VARCHAR(100) NOT NULL,
  `numero` INT NULL,
  `complemento` VARCHAR(50) NULL,
  `bairro` VARCHAR(50) NULL,
  `cidade` VARCHAR(50) NULL,
  `estado` VARCHAR(2) NULL,
  PRIMARY KEY (`id_endereco`),
  INDEX `fk_endereco_usuario_idx` (`id_usuario` ASC),
  CONSTRAINT `fk_endereco_usuario`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `user` (`id_user`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table pedido
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`pedido` (
  `id_pedido` INT NOT NULL AUTO_INCREMENT,
  `id_usuario` INT NOT NULL,
  `data_pedido` DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  `status` ENUM('aguardando_pagamento', 'em_preparacao', 'a_caminho', 'entregue', 'cancelado') NOT NULL DEFAULT 'aguardando_pagamento',
  `pedidocol` VARCHAR(45) NOT NULL,
  `valor_total` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id_pedido`),
  INDEX `fk_pedido_user_idx` (`id_usuario` ASC),
  CONSTRAINT `fk_pedido_user`
    FOREIGN KEY (`id_usuario`)
    REFERENCES `user` (`id_user`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table itemPedido
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`itemPedido` (
  `id_itemPedido` INT NOT NULL AUTO_INCREMENT,
  `id_pedido` INT NOT NULL,
  `id_produto` INT NOT NULL,
  `quantidade` INT NOT NULL,
  `itemPedidocol` INT NOT NULL,
  `preco_unitario` DECIMAL(10,2) NOT NULL,
  PRIMARY KEY (`id_itemPedido`),
  INDEX `fk_item_pedido_idx` (`id_pedido` ASC),
  INDEX `fk_item_produto_idx` (`id_produto` ASC),
  CONSTRAINT `fk_item_pedido`
    FOREIGN KEY (`id_pedido`)
    REFERENCES `pedido` (`id_pedido`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_item_produto`
    FOREIGN KEY (`id_produto`)
    REFERENCES `produto` (`id_produto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table carrinho
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`carrinho` (
  `id_carrinho` INT NOT NULL AUTO_INCREMENT,
  `id_user` INT NOT NULL,
  `data_criacao` DATETIME NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_carrinho`),
  INDEX `fk_carrinho_user_idx` (`id_user` ASC),
  CONSTRAINT `fk_carrinho_user`
    FOREIGN KEY (`id_user`)
    REFERENCES `user` (`id_user`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table itemCarrinho
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`itemCarrinho` (
  `id_itemCarrinho` INT NOT NULL AUTO_INCREMENT,
  `id_carrinho` INT NOT NULL,
  `id_produto` INT NOT NULL,
  `quantidade` INT NOT NULL,
  PRIMARY KEY (`id_itemCarrinho`),
  INDEX `fk_itemCarrinho_carrinho_idx` (`id_carrinho` ASC),
  INDEX `fk_item_produto_idx` (`id_produto` ASC),
  CONSTRAINT `fk_itemCarrinho_carrinho`
    FOREIGN KEY (`id_carrinho`)
    REFERENCES `carrinho` (`id_carrinho`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION,
  CONSTRAINT `fk_item_produto`
    FOREIGN KEY (`id_produto`)
    REFERENCES `produto` (`id_produto`)
    ON DELETE NO ACTION
    ON UPDATE NO ACTION
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table receita
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`receita` (
  `id_receita` INT NOT NULL AUTO_INCREMENT,
  `id_user` INT NOT NULL,
  `titulo` VARCHAR(100) NOT NULL,
  `data_criacao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_receita`),
  INDEX `fk_receita_user_idx` (`id_user` ASC),
  CONSTRAINT `fk_receita_user`
    FOREIGN KEY (`id_user`)
    REFERENCES `user` (`id_user`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table receita_produto
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`receita_produto` (
  `id_receita_produto` INT NOT NULL AUTO_INCREMENT,
  `id_receita` INT NOT NULL,
  `id_produto` INT NOT NULL,
  `quantidade` INT NOT NULL DEFAULT 1,
  PRIMARY KEY (`id_receita_produto`),
  INDEX `fk_receita_produto_idx` (`id_receita` ASC),
  INDEX `fk_produto_receita_idx` (`id_produto` ASC),
  CONSTRAINT `fk_receita_produto`
    FOREIGN KEY (`id_receita`)
    REFERENCES `receita` (`id_receita`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_produto_receita`
    FOREIGN KEY (`id_produto`)
    REFERENCES `produto` (`id_produto`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB;

-- -----------------------------------------------------
-- Table aviso
-- -----------------------------------------------------
CREATE TABLE IF NOT EXISTS `mydb`.`aviso` (
  `id_aviso` INT NOT NULL AUTO_INCREMENT,
  `titulo` VARCHAR(255) NOT NULL,
  `conteudo` TEXT NOT NULL,
  `tipo` VARCHAR(20) NOT NULL,
  `data_publicacao` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `data_expiracao` DATETIME NULL,
  PRIMARY KEY (`id_aviso`)
) ENGINE=InnoDB;

-- ==========================================================
-- Tabela: regra_pontuacao
-- ==========================================================
CREATE TABLE IF NOT EXISTS `mydb`.`regra_pontuacao` (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    valor_minimo_compra DOUBLE NOT NULL,
    pontos_por_valor INT NOT NULL,
    teto_maximo_pontos INT NOT NULL,
    ativo BOOLEAN NOT NULL,
    data_inicio DATETIME(6) NULL,
    data_fim DATETIME(6) NULL,
    criado_em DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    atualizado_em DATETIME(6) NULL ON UPDATE CURRENT_TIMESTAMP(6)
);



SET SQL_MODE=@OLD_SQL_MODE;
SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS;
SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS;
