# Use a imagem oficial do MySQL, versão 8.0
FROM mysql:8.0

# Define as variáveis de ambiente para o banco de dados
# O usuário root é padrão, aqui definimos a senha
ENV MYSQL_ROOT_PASSWORD=root

# Cria um banco de dados com o nome "pontocerto" na inicialização
ENV MYSQL_DATABASE=pontocerto

# Copia o script de criação e população do banco para o diretório de inicialização do container.
# Qualquer script .sql neste diretório é executado automaticamente quando o container é criado.
COPY banco_completo.sql /docker-entrypoint-initdb.d/
COPY produtos-completos.sql /docker-entrypoint-initdb.d/

# Expõe a porta padrão do MySQL
EXPOSE 3306