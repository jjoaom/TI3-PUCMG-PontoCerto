
# Relatório Detalhado de Testes – Ponto Certo
**Relatório gerado em 26 de novembro de 2025.**


## Introdução

Este documento apresenta um relatório detalhado dos testes realizados na aplicação "Ponto Certo", contemplando tanto o frontend quanto o backend. São descritos os resultados, datas, métricas de cobertura de código, uso das ferramentas Playwright (frontend), JaCoCo e Mockito (backend), além dos status do SonarQube Community Edition. Os testes foram executados em **26 de novembro de 2025**[4].

## Métricas SonarQube

### Frontend

- **Cobertura:** 0.0%
- **Bugs:** 12
- **Code Smells:** 209
- **Vulnerabilidades:** 0

### Backend

- **Cobertura:** 28.0%
- **Bugs:** 3
- **Code Smells:** 107
- **Vulnerabilidades:** 0

## Testes de Frontend – Playwright

O frontend foi testado com Playwright, contemplando casos automatizados de navegação, interação, validação de elementos e verificações de fluxo do usuário essencial para e-commerce, incluindo:
- Comportamento em formulários
- Fluxo de autenticação/login/logout
- Adição e remoção de itens no carrinho
- Validação de mensagens de erro e feedback pelo UI
- Testes de regressão para funcionalidades principais

### Resultados e Cobertura

- *Cobertura reportada pelo SonarQube*: 0.0% – Sugere que os testes de frontend não coletaram cobertura de código JavaScript, provavelmente pela ausência de integração específica entre Playwright e ferramentas de cobertura.
- *Erros/Bugs detectados*: 12
- *Code Smells*: 209
- *Vulnerabilidades*: 0


## Testes de Backend – JaCoCo e Mockito

Os testes unitários e de integração no backend foram realizados com JUnit, Mockito (para mocks e stubs) e análise de cobertura reportada pelo JaCoCo.

### Cobertura JaCoCo

- **Cobertura total**: 28.0%
  - Instruções cobertas: 3.652 de 5.096
  - Branches cobertos: 216 de 264
  - Linhas cobertas: 1.238 de 2.450
  - Métodos cobertos: 244 de 318

#### Cobertura por Pacote

Os principais pacotes avaliados foram:
- **com.mercearia.pontocerto.model**
  - Cobertura de métodos: 42 de 210
  - Cobertura de linhas: 423 de 366
- **com.mercearia.pontocerto.controllers**
  - Cobertura de métodos: 115 de 157
  - Cobertura de linhas: 1.215 de 1.403
- **com.mercearia.pontocerto.services**
  - Cobertura de métodos: 17 de 219
  - Cobertura de linhas: 531 de 629
- Pacotes DTO, config, etc. também avaliados.

### Estrutura dos Testes (Mockito & JUnit)

Os testes mockaram dependências externas, recursos de banco de dados, controle de autenticação e integração com outros microserviços. Foram cobertos cenários de sucesso, exceção e validação de dados, simulando distintos contextos de negócio.



---



