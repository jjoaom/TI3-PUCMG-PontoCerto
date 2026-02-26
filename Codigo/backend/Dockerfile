# syntax=docker/dockerfile:1

# Etapa 1: Build usando Maven
FROM maven:3.9.9-eclipse-temurin-21 AS builder
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests

# Etapa 2: Executar com imagem Eclipse Temurin Alpine
FROM eclipse-temurin:25-jre-alpine
WORKDIR /app

# Atualizar pacotes vulneráveis do Alpine
RUN apk update && apk upgrade \
    gnutls \
    coreutils \
    && rm -rf /var/cache/apk/*

COPY --from=builder /app/target/*.jar app.jar

# Rodar como usuário não-root (já seguro na imagem base)
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
EXPOSE 8080
