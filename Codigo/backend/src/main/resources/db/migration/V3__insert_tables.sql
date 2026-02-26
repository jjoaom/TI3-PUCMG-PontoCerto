-- USERS
INSERT INTO users (email, enabled, password, username, pontos) VALUES
  ('febaron973@etenx.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'febaron973@etenx.com', 5),
  ('joao@example.com',     1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'joao@example.com',     5),
  ('gehej75103@mv6a.com',  1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'gehej75103@mv6a.com',  5),
  ('teste@gmail.com',      1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'teste@gmail.com',      6),
  ('adminCerto@test.com',  1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'adminCerto',           1),
  ('yoxivef115@auslank.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','yoxivef115@auslank.com',1),
  ('teste234@auslank.com',   1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','teste234@auslank.com',  1),
  ('etewasd34@auslank.com',  0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','etewasd34@auslank.com', 1),
  ('3745846d34@auslank.com', 0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','3745846d34@auslank.com',1),
  ('becalot156@protonza.com',0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','becalot156@protonza.com',1),
  ('recice4206@rograc.com',  0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','recice4206@rograc.com', 1),
  ('hecoke5794@hiepth.com',  0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','hecoke5794@hiepth.com', 1),
  ('mijene8273@rograc.com',  0, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm','mijene8273@rograc.com', 1),
  ('maria.silva@email.com', 1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'mariasilva',          0),
  ('carlos.souza@email.com',1, '$2a$10$WgiWPPgtF3jE8fF9cGjaMesaQ4D8iQfSO5iIbNomG2jh5hrt8F1gm', 'carlossouza',         0);

-- USER ROLES (mapeado por email/username)
INSERT INTO user_roles (user_id, role)
SELECT u.id, 'USER'
FROM users u
WHERE u.email IN (
  'febaron973@etenx.com',
  'joao@example.com',
  'gehej75103@mv6a.com',
  'teste@gmail.com',
  'yoxivef115@auslank.com',
  'teste234@auslank.com',
  'etewasd34@auslank.com',
  '3745846d34@auslank.com',
  'becalot156@protonza.com',
  'recice4206@rograc.com',
  'hecoke5794@hiepth.com',
  'mijene8273@rograc.com',
  'maria.silva@email.com',
  'carlos.souza@email.com'
);

INSERT INTO user_roles (user_id, role)
SELECT u.id, 'ADMIN'
FROM users u
WHERE u.username = 'adminCerto';

-- CUSTOMERS (usa email do user)
INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '42325376457', 'febaron973', '24234234343', u.id
FROM users u WHERE u.email = 'febaron973@etenx.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '12345678900', 'João', '31999999999', u.id
FROM users u WHERE u.email = 'joao@example.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '42423423423', 'gehej75103', '23542352353', u.id
FROM users u WHERE u.email = 'gehej75103@mv6a.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '23523423423', 'teste', '35424234234', u.id
FROM users u WHERE u.email = 'teste@gmail.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '45268670978', 'yoxivef115@auslank.com', '42142112342', u.id
FROM users u WHERE u.email = 'yoxivef115@auslank.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '12312412312', 'yoxivef115', '12312441324', u.id
FROM users u WHERE u.email = 'teste234@auslank.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '34745856957', 'tesas', '23523534634', u.id
FROM users u WHERE u.email = 'etewasd34@auslank.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '36457856957', 'tesas', '23523534634', u.id
FROM users u WHERE u.email = '3745846d34@auslank.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '37778887575', 'becalot156', '23463463456', u.id
FROM users u WHERE u.email = 'becalot156@protonza.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '32322678999', 'recice4206', '23463463456', u.id
FROM users u WHERE u.email = 'recice4206@rograc.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '40004563532', 'hecoke5794', '32785696790', u.id
FROM users u WHERE u.email = 'hecoke5794@hiepth.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '40004234532', '2634745', '65475698679', u.id
FROM users u WHERE u.email = 'mijene8273@rograc.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '11122233344', 'Maria Silva', '31988887777', u.id
FROM users u WHERE u.email = 'maria.silva@email.com';

INSERT INTO customers (cpf, name, telefone, user_id)
SELECT '55566677788', 'Carlos Souza', '21999998888', u.id
FROM users u WHERE u.email = 'carlos.souza@email.com';

-- ENDERECO (mapeado por CPF do cliente)
INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'São Silvano', '29703177', 'Colatina', '13', 'Rua Antônio Wady Jarjura', c.id, NULL, 'ES'
FROM customers c WHERE c.cpf = '42325376457';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Centro', '30140071', 'Belo Horizonte', '123', 'Rua Teste', c.id, NULL, 'MG'
FROM customers c WHERE c.cpf = '12345678900';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Matapoã', '49008324', 'Aracaju', '13', 'Estrada Domingos Sávio Vieira', c.id, NULL, 'SE'
FROM customers c WHERE c.cpf = '42423423423';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Paulicéia', '13424030', 'Piracicaba', '0', 'Rua Dona Virginia Zaia', c.id, NULL, 'SP'
FROM customers c WHERE c.cpf = '23523423423';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Dois Carneiros', '54280780', 'Jaboatão dos Guararapes', '13', '2ª Travessa do Pacheco', c.id, '', 'PE'
FROM customers c WHERE c.cpf = '45268670978';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Centro', '30140071', 'Belo Horizonte', '456', 'Rua das Flores', c.id, 'Apto 101', 'MG'
FROM customers c WHERE c.cpf = '11122233344';

INSERT INTO endereco (bairro, cep, cidade, numero, rua, customer_id, complemento, estado)
SELECT 'Copacabana', '22041001', 'Rio de Janeiro', '789', 'Av. Atlântica', c.id, NULL, 'RJ'
FROM customers c WHERE c.cpf = '55566677788';

-- CARRINHO (por email)
INSERT INTO carrinho (data_criacao, user_id)
SELECT NOW(6), u.id
FROM users u WHERE u.email = 'maria.silva@email.com';

INSERT INTO carrinho (data_criacao, user_id)
SELECT NOW(6), u.id
FROM users u WHERE u.email = 'carlos.souza@email.com';

-- PEDIDO (por email)
INSERT INTO pedido (data_pedido, status, valor_total, user_id)
SELECT NOW(6), 'FINALIZADO', 58.30, u.id
FROM users u WHERE u.email = 'maria.silva@email.com';

INSERT INTO pedido (data_pedido, status, valor_total, user_id)
SELECT NOW(6), 'AGUARDANDO_PAGAMENTO', 25.90, u.id
FROM users u WHERE u.email = 'carlos.souza@email.com';

-- ITEM_CARRINHO (exemplo: Maria e Carlos, produtos identificados por código de barras)

-- Carrinho da Maria: 2x produto A, 1x produto B
INSERT INTO item_carrinho (quantidade, id_carrinho, id_produto)
SELECT 2, c.id, p.id
FROM carrinho c
JOIN users u   ON u.id = c.user_id
JOIN produto p ON p.codigo_barras = '7891025021117' -- ajuste para o código do produto desejado
WHERE u.email = 'maria.silva@email.com';

INSERT INTO item_carrinho (quantidade, id_carrinho, id_produto)
SELECT 1, c.id, p.id
FROM carrinho c
JOIN users u   ON u.id = c.user_id
JOIN produto p ON p.codigo_barras = '1'            -- ajuste para outro produto
WHERE u.email = 'maria.silva@email.com';

-- Carrinho do Carlos: 3x produto A
INSERT INTO item_carrinho (quantidade, id_carrinho, id_produto)
SELECT 3, c.id, p.id
FROM carrinho c
JOIN users u   ON u.id = c.user_id
JOIN produto p ON p.codigo_barras = '7891025021117'
WHERE u.email = 'carlos.souza@email.com';


-- ITEM_PEDIDO (ligando pedido ao produto pelo código de barras e usuário)

-- Pedido FINALIZADO da Maria
INSERT INTO item_pedido (preco_unitario, quantidade, id_pedido, id_produto)
SELECT 25.90, 2, ped.id, p.id
FROM pedido ped
JOIN users u   ON u.id = ped.user_id
JOIN produto p ON p.codigo_barras = '7891025021117'
WHERE ped.status = 'FINALIZADO'
  AND ped.valor_total = 58.30
  AND u.email = 'maria.silva@email.com';

INSERT INTO item_pedido (preco_unitario, quantidade, id_pedido, id_produto)
SELECT 7.50, 1, ped.id, p.id
FROM pedido ped
JOIN users u   ON u.id = ped.user_id
JOIN produto p ON p.codigo_barras = '1'
WHERE ped.status = 'FINALIZADO'
  AND ped.valor_total = 58.30
  AND u.email = 'maria.silva@email.com';

-- Pedido AGUARDANDO_PAGAMENTO do Carlos
INSERT INTO item_pedido (preco_unitario, quantidade, id_pedido, id_produto)
SELECT 25.90, 1, ped.id, p.id
FROM pedido ped
JOIN users u   ON u.id = ped.user_id
JOIN produto p ON p.codigo_barras = '7891025021117'
WHERE ped.status = 'AGUARDANDO_PAGAMENTO'
  AND ped.valor_total = 25.90
  AND u.email = 'carlos.souza@email.com';


-- RECEITA (Arroz de Forno da Maria)
INSERT INTO receita (data_criacao, titulo, id_user)
SELECT NOW(6), 'Arroz de Forno', u.id
FROM users u
WHERE u.email = 'maria.silva@email.com';

-- RECEITA_PRODUTO (1x produto A na receita Arroz de Forno)
INSERT INTO receita_produto (quantidade, id_produto, id_receita)
SELECT 1, p.id, r.id_receita
FROM receita r
JOIN users u   ON u.id = r.id_user
JOIN produto p ON p.codigo_barras = '7891025021117'
WHERE r.titulo = 'Arroz de Forno'
  AND u.email = 'maria.silva@email.com';



-- VERIFICATION_TOKENS (por email do usuário)
INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 13:33:23.209406', '0ba5cbe0-0e61-4492-869d-933d2e1231e5', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'febaron973@etenx.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 13:37:28.962044', '3d7550fa-0575-4857-b5b5-0f27433029e0', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'joao@example.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 14:03:03.139117', '6e4bfb9c-3cf8-4fe5-917a-f81199bdcc2e', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'gehej75103@mv6a.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 14:06:09.647146', 'e9e16d78-7d51-4ff3-8da0-639263f8f086', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'teste@gmail.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 14:36:04.757368', 'e694e780-bf7d-4e66-a3a8-40ff3a1e20f0', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'yoxivef115@auslank.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 15:47:57.370217', 'a02f8920-beb4-432d-b498-f8b1f6e12c50', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'teste234@auslank.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 15:59:26.132323', '818af414-a0be-45bd-bf64-387020213fa5', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'etewasd34@auslank.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 15:59:40.796152', 'd4c5feaf-6980-4cef-9403-98e151f0c15f', 'CONFIRMATION', u.id
FROM users u WHERE u.email = '3745846d34@auslank.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 16:18:34.856279', '8016faab-8c5e-482d-9552-e03cc1df060a', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'becalot156@protonza.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 16:34:50.644626', '43b06e28-f4a8-42ec-95a1-c129e029480c', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'recice4206@rograc.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 17:05:35.024113', 'a1fcb718-1d8e-4f4c-859f-907062f6586e', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'hecoke5794@hiepth.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT '2025-09-29 17:08:11.479405', 'a5796db6-e765-4fdd-ae44-1c2fcab9d643', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'mijene8273@rograc.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT DATE_ADD(NOW(6), INTERVAL 7 DAY), 'token-maria', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'maria.silva@email.com';

INSERT INTO verification_tokens (expiry_date, token, type, user_id)
SELECT DATE_ADD(NOW(6), INTERVAL 7 DAY), 'token-carlos', 'CONFIRMATION', u.id
FROM users u WHERE u.email = 'carlos.souza@email.com';
