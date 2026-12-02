<!-- Esse template de README.md é apenas uma sugestão. Lembrando que HTML funciona aqui! -->
<!-- Ao longo do documento, algumas partes estarão comentadas e podem ser utilizadas opcionalmente. -->

<!-- Se o projeto tiver uma logo, pode ser interessante colocá-la aqui. -->
# Achados e Perdidos USP

<!-- Descreva brevemente o objetivo do projeto, será a primeira parte lida ao entrar no repositório. -->
<!-- Links essenciais (como onde o projeto está sendo hospedado se for web) podem ficar aqui também. -->
## 🧪 Sobre o Projeto
Perder um pertence pelo campus (carteira, crachá, chaves, casaco) é um problema comum entre os estudantes. Muitas vezes, quem encontra um objeto não sabe onde deixá-lo ou posta em grupos informais onde a informação se perde rapidamente.

O **Achados & Perdidos USP** centraliza essas informações em um só lugar, permitindo buscas rápidas por local, categoria e descrição, facilitando o reencontro de objetos com seus donos.

<!-- Essa seção pode ser usada para detalhar de forma mais técnica os processos empregados no projeto. -->
## ⚙️ Tecnologias Utilizadas
- **Frontend:** [React](https://react.dev/) + [Vite](https://vite.dev/) + [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) + [TanStack Query](https://tanstack.com/query)
- **Backend:** [Java 25](https://www.java.com/) / [Spring Boot](https://spring.io/projects/spring-boot) + [Flyway](https://flywaydb.org/) + [Maven](https://maven.apache.org/)
- **Banco de Dados:** [PostgreSQL](https://www.postgresql.org/) + [Docker](https://www.docker.com/)

<!-- Descreva em detalhes como fazer o projeto rodar localmente, incluindo as depedências que devem ser instaladas. -->
<!-- É interessante utilizar blocos de código nessa seção para mostrar os comandos que devem ser executados. -->
## 📝 Como Rodar

### Pré-requisitos
- [Docker](https://www.docker.com/) (e Docker Compose)
- [Node.js](https://nodejs.org/) (v20+)
- [Java 25](https://adoptium.net/) (opcional, apenas se quiser rodar o backend fora do Docker)

### 1. Configurar variáveis de ambiente
Copie os arquivos de exemplo e preencha o `GOOGLE_CLIENT_ID` / `VITE_GOOGLE_CLIENT_ID`:

```bash
cp .env.example .env
cp frontend/.env.example frontend/.env
```

### 2. Subir o banco e o backend
Com Docker Compose (sobe o PostgreSQL e a API na porta `8080`):

```bash
docker compose up -d
```

*(Opcional) Se preferir rodar apenas o banco no Docker e iniciar o backend pelo Maven:*

```bash
docker compose up -d postgres
cd backend
./mvnw spring-boot:run   # no Windows: .\mvnw.cmd spring-boot:run
```

### 3. Rodar o frontend
Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

Depois, acesse:
- **Frontend:** http://localhost:5173
- **API:** http://localhost:8080

<!-- Descreva o processo de contribuir para o projeto: issues, pull requests, etc... -->
<!-- Para projetos maiores, é interessante ter linkado aqui um documento de contribuição com ainda mais detalhes. -->
## 🤝 Como Contribuir

1. **Issues:** Encontrou um bug ou tem uma sugestão? Abra uma issue usando os templates do repositório (relatório de bug ou solicitação de feature).
2. **Branch:** Crie uma branch a partir da `main` seguindo um padrão descritivo:
   ```bash
   git checkout -b feat/nome-da-feature
   # ou
   git checkout -b fix/nome-do-ajuste
   ```
3. **Commits:** Faça commits claros e objetivos descrevendo o que foi alterado.
4. **Pull Request:** Abra um Pull Request para a branch `main` explicando suas mudanças e como testá-las (e, se houver alterações visuais no frontend, inclua prints).

<!-- Imagens do projeto rodando ou de gráficos que expliquem seu funcionamento podem ser anexados aqui. -->
<!-- As imagens podem estar hospedadas no próprio projeto. -->
<!--
## 📷 Screenshots
<img src="https://github.com/USPCodeLabSanca/Site-USPCodeLab/blob/938f77ae42d295c8856ea90fb1ed78616badd1d8/frontend/src/assets/logos/logo.png" alt="Imagem de Exemplo" width="738">
-->

<!-- Em alguns casos, é interessante ter um email ou telegram de contato para o projeto. Geralmente do líder do projeto. -->
<!--
## ☎️ Contato
**Email:** user@email.com

**Telegram:** @user
-->


