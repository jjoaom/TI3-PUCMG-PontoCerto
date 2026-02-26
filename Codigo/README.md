# Código do Projeto Ponto Certo

Mantenha neste diretório todo o código do projeto. Se necessário, descreva neste arquivo aspectos relevantes da estrutura de diretórios criada para organização do código.

## Backend
O backend da aplicação foi desenvolvido utilizando as seguintes tecnologias:
- Java
- Springboot
- Springsecurity
- Docker

## Frontend
O frontend foi construído com:
- React Vite
- Bootstrap

---

## Como Executar o Projeto

Para rodar o projeto localmente, siga os passos abaixo:

### Pré-requisitos
* Java
* Maven
> Opcional
* Docker

### Backend
#### Java Maven
1.  Instale o [Java Maven](https://maven.apache.org/download.cgi) 
2. Navegue até o diretório `backend/`.
3.  Rode o comando: `mvn spring-boot:run`
4.  Acesse o endereço da API: http://localhost/8080
#### Docker
1.  Instale o [WSL](https://learn.microsoft.com/pt-br/windows/wsl/install)
2.  Instale o [Docker Desktop](https://www.docker.com/products/docker-desktop/)
3. Navegue até o diretório `Codigo/`.
4.  Rode o comando: `docker-compose up --build`
5.  Acesse o endereço da API: http://localhost/8080
6. Quando desejar encerrar o container basta digitar: `docker-compose down -v`
## OBS: Caso esteja enfrentando dificuldade para gerar um novo container atualizado, sugiro utilizar o comando a seguir: `docker-compose build --no-cache up`

### Frontend
1.  Instale o [NPM](https://nodejs.org/pt/download)
2. Navegue até o diretório `frontend/pontocerto/`.
3.  Instale as dependências com `npm install`.
4.  Inicie a aplicação com `npm run dev`.
5. Acesse o endereço local da aplicação: http://localhost/5173

---

##  Estrutura de Diretórios
* `backend/`: Contém o código-fonte da aplicação backend.
* `frontend/`: Contém o código-fonte da aplicação frontend.
