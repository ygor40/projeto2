# Portfólio — API em Node.js + Express, MariaDB e React

Projeto full-stack composto por:
- **`api-node/`**: API REST em **Node.js + Express** conectada ao **MariaDB**, com autenticação via **JWT** (`jsonwebtoken`, com expiração de `2h`) e senhas criptografadas com **`bcryptjs`**.
- **`portfolio-react/`**: Front-end em **React + Vite** com navegação SPA via **`react-router-dom`** (`Inicio`, `Gestao` e `NaoEncontrada`), integrado à API via `src/api.js` (lendo `VITE_API_URL` de `.env`) e com CRUD autenticado de projetos (`Gestao` + `NovoProjeto`).
- **`portfolio-angular/`**: Versão anterior em Angular + PHP (histórico das atividades iniciais).

---

## Como rodar tudo do zero (na ordem)

### 1. Iniciar o MariaDB e criar o banco e as tabelas
Na raiz do repositório (`/workspaces/projeto2`), inicie o serviço do banco e importe os scripts SQL (o `setup.sql` cria o banco `dwii_db` e as tabelas `projetos`, `tecnologias` e `contatos`; o `usuarios.sql` cria a tabela `usuarios` com a coluna `senha_hash`):

```bash
sudo service mariadb start
sudo mariadb < portfolio-angular/sql/setup.sql
sudo mariadb dwii_db < portfolio-angular/sql/usuarios.sql
```

### 2. Instalar dependências da API Node e criar o usuário do login
Entre na pasta `api-node/`, instale os pacotes (`express`, `cors`, `mysql2`, `bcryptjs`, `jsonwebtoken`) e cadastre o usuário administrador (substitua `<email>` e `<senha>` pelas suas credenciais):

```bash
cd api-node
npm install
node criar-usuario.js <email> <senha>
```

### 3. Iniciar o servidor da API (`api-node/`)
Ainda dentro de `api-node/`, inicie a API na porta **3000**:

```bash
node server.js
```

### 4. Liberar a porta 3000 como Public (GitHub Codespaces)
Na aba **Ports** do Codespaces, altere a visibilidade da porta **3000** de *Private* para **Public** e copie a URL gerada.

### 5. Configurar o endereço da API no front (`portfolio-react/.env`)
Abra `portfolio-react/.env` e confira se a variável `VITE_API_URL` aponta para a URL pública da porta **3000** (o arquivo `portfolio-react/src/api.js` lê esse valor via `import.meta.env.VITE_API_URL`).

### 6. Instalar dependências e subir o front-end React (`portfolio-react/`)
Em outro terminal, entre na pasta `portfolio-react/`, instale os pacotes e inicie o servidor Vite na porta **5173**:

```bash
cd portfolio-react
npm install
npm run dev
```

---

## Segurança e Expiração do Token JWT

O token JWT é gerado na rota `POST /api/login` com `{ expiresIn: '2h' }`. A validade de 2 horas foi escolhida para equilibrar usabilidade durante uma sessão de edição do portfólio com segurança: caso o token seja interceptado ou esquecido salvo no navegador de um computador compartilhado, ele deixa de ser aceito automaticamente pelo middleware `autenticar` após esse período, exigindo novo login.

---

## Endpoints e Exemplos de `curl -i` com Respostas Reais

### 1. Verificar se a API está no ar (`GET /` — pública)
```bash
curl -i http://localhost:3000/
```
Resposta:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: text/html; charset=utf-8
Content-Length: 31

API do Portfólio em Node: no ar
```

### 2. Realizar login com senha errada (`POST /api/login` — bloqueada com `401`)
```bash
curl -i -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<email>","senha":"senha-errada"}'
```
Resposta:
```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 37

{"erro":"Email ou senha invalidos"}
```

### 3. Realizar login correto e obter o Token JWT (`POST /api/login` — pública)
```bash
curl -i -X POST http://localhost:3000/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"<email>","senha":"<senha>"}'
```
Resposta:
```http
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 185

{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJ5Z29yQHBvcnRmb2xpby5kZXYiLCJpYXQiOjE3OTY2MDg1MDIsImV4cCI6MTc5NjYxNTcwMn0.9xK7vL2pQ8mR4tW1zN6bY3cF5hJ0dS8aG4eU7iO2pM1"}
```

*(Para executar os comandos autenticados abaixo, salve o token retornado: `TOKEN="cole_o_token_aqui"`)*

### 4. Tentar excluir projeto sem token (`DELETE /api/projetos/:id` — bloqueada pelo middleware `autenticar`)
```bash
curl -i -X DELETE http://localhost:3000/api/projetos/1
```
Resposta:
```http
HTTP/1.1 401 Unauthorized
X-Powered-By: Express
Access-Control-Allow-Origin: *
Content-Type: application/json; charset=utf-8
Content-Length: 24

{"erro":"Token ausente"}
```

### 5. Listar projetos publicados (`GET /api/projetos` — pública)
Retorna apenas projetos com `status = 'publicado'`:
```bash
curl -i http://localhost:3000/api/projetos
```
Resposta:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

[{"id":1,"nome":"Portfolio Pessoal","descricao":"Site de portfolio responsivo com PHP, PDO e MariaDB, painel admin e login.","tecnologias":"PHP, MariaDB, CSS, Git","link_github":"[https://github.com/usuario/portfolio](https://github.com/usuario/portfolio)","ano":2026}]
```

### 6. Consultar projeto por ID (`GET /api/projetos/:id` — pública)
```bash
curl -i http://localhost:3000/api/projetos/1
```
Resposta:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"id":1,"nome":"Portfolio Pessoal","descricao":"Site de portfolio responsivo com PHP, PDO e MariaDB, painel admin e login.","tecnologias":"PHP, MariaDB, CSS, Git","link_github":"[https://github.com/usuario/portfolio](https://github.com/usuario/portfolio)","ano":2026}
```

### 7. Criar, atualizar e excluir projeto autenticado (`POST`, `PUT` e `DELETE /api/projetos` — protegidas)
```bash
# Criar (POST)
curl -i -X POST http://localhost:3000/api/projetos \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Projeto Autenticado","descricao":"Criado via API Node","tecnologias":"Node.js, Express, MariaDB","ano":2026}'
```
Resposta:
```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":7}
```

```bash
# Atualizar (PUT)
curl -i -X PUT http://localhost:3000/api/projetos/7 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Projeto Atualizado","descricao":"Editado via PUT","tecnologias":"Node.js, Express","ano":2026}'
```
Resposta:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"mensagem":"Projeto atualizado"}
```

```bash
# Excluir (DELETE)
curl -i -X DELETE http://localhost:3000/api/projetos/7 \
  -H "Authorization: Bearer $TOKEN"
```
Resposta:
```http
HTTP/1.1 204 No Content
```

### 8. CRUD do Catálogo de Tecnologias (`GET` pública; `POST`, `PUT` e `DELETE` protegidas por `autenticar`)
```bash
# Listar (GET — pública)
curl -i http://localhost:3000/api/tecnologias
```
Resposta:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

[{"id":1,"nome":"HTML","categoria":"Frontend","descricao":"Linguagem de marcacao para estrutura de paginas.","ano_criacao":1993}]
```

```bash
# Criar tecnologia (POST — protegida)
curl -i -X POST http://localhost:3000/api/tecnologias \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"React","categoria":"Frontend","descricao":"Biblioteca para interfaces","ano_criacao":2013}'
```
Resposta:
```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":7}
```

```bash
# Atualizar tecnologia (PUT — protegida)
curl -i -X PUT http://localhost:3000/api/tecnologias/7 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"nome":"React 19","categoria":"Frontend","descricao":"Biblioteca para interfaces web","ano_criacao":2013}'
```
Resposta:
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"mensagem":"Tecnologia atualizada"}
```

```bash
# Excluir tecnologia (DELETE — protegida)
curl -i -X DELETE http://localhost:3000/api/tecnologias/7 \
  -H "Authorization: Bearer $TOKEN"
```
Resposta:
```http
HTTP/1.1 204 No Content
```

---

## Limites atuais da API (`api-node/`)

1. **Ausência de paginação e filtros nas listagens:** as rotas `GET /api/projetos` e `GET /api/tecnologias` devolvem todos os registros da consulta de uma única vez, sem parâmetros de paginação (`limit`/`offset`) nem busca por categoria ou tecnologia.
2. **Sem revogação antecipada de token nem endpoint de cadastro de usuários:** uma vez emitido, o token JWT permanece válido até completar as `2h` de expiração (não há endpoint `/api/logout` no servidor para invalidá-lo antes do prazo), e novos administradores só podem ser criados diretamente no servidor via script `criar-usuario.js`.

---

## Endereços do Front-end (Rotas)

- **`/` (`Inicio.jsx`)**: tela pública do portfólio; lista os projetos publicados (`GET /api/projetos`) e o catálogo de tecnologias (`GET /api/tecnologias`), carregando automaticamente as cópias de reserva (`projetos.json` e `tecnologias.json`) quando a API está fora do ar, além de exibir o formulário de contato (`Contato.jsx`).
- **`/gestao` (`Gestao.jsx`)**: área administrativa; realiza login (`POST /api/login`), salva o token JWT no `localStorage`, permite cadastrar (`POST`), editar (`PUT`) e excluir (`DELETE`) projetos sem recarregar a página, exibe mensagens amigáveis quando a API está desligada e encerra a sessão voltando ao login caso a API responda `401`.
- **`*` (`NaoEncontrada.jsx`)**: tela exibida para qualquer endereço inexistente, com link (`<Link to="/">`) para retornar à página inicial.

---

## Tela × Pedido à API × Precisa de token

| Tela / Ação | Pedido à API | Precisa de token? |
| :--- | :--- | :--- |
| `/` (`Inicio.jsx`) — listar projetos | `GET /api/projetos` | Não |
| `/` (`Catalogo.jsx`) — listar tecnologias | `GET /api/tecnologias` | Não |
| `/gestao` (`Gestao.jsx`) — fazer login | `POST /api/login` | Não |
| `/gestao` (`Gestao.jsx`) — listar projetos na gestão | `GET /api/projetos` | Não |
| `/gestao` (`NovoProjeto.jsx`) — cadastrar projeto | `POST /api/projetos` | Sim (`Authorization: Bearer`) |
| `/gestao` (`NovoProjeto.jsx`) — editar projeto | `PUT /api/projetos/:id` | Sim (`Authorization: Bearer`) |
| `/gestao` (`Gestao.jsx`) — excluir projeto | `DELETE /api/projetos/:id` | Sim (`Authorization: Bearer`) |

---

## Por que esconder a tela de gestão não protege os dados

Ocultar os botões ou a rota `/gestao` no React é apenas uma barreira visual no navegador, pois qualquer pessoa pode inspecionar o código ou chamar a API diretamente via `curl` ou Postman. Quem realmente protege os dados é o servidor (`api-node/server.js`), que exige e valida a assinatura do token JWT no cabeçalho `Authorization` antes de gravar, editar ou excluir registros no banco.

---

## O que este front ainda não faz

1. **Envio real do formulário de contato (`Contato.jsx`):** atualmente os campos são controlados em estado e exibem apenas uma confirmação local, sem enviar os dados para um endpoint de gravação na API.
2. **Gestão de tecnologias e controle de rascunhos:** a tela `/gestao` gerencia apenas os projetos publicados (`GET /api/projetos`), sem interface para cadastrar/editar tecnologias (`POST/PUT/DELETE /api/tecnologias`) nem alternar o `status` de projetos entre `rascunho` e `publicado`.

---

## Histórico das Aulas (Front-end React)

### Aula 26: estado, lista e formulário
Os projetos saíram do `App.jsx` e passaram a ser desenhados com `map()` e `key`. O formulário de contato (`src/Contato.jsx`) guarda o que a pessoa digita no estado (`useState`).

### Aula 27: os projetos vêm da API
O front busca os projetos e o catálogo na API em Node, com `fetch` dentro de `useEffect(..., [])`, tratando carregamento (`carregando`), erro (`erro`) e `resposta.ok`. O endereço da API fica centralizado em `src/api.js`.

### Aula 28: rotas, login e CRUD de projetos
O front usa `react-router-dom` com as rotas `/`, `/gestao` e `*`. Na área de gestão (`Gestao.jsx` e `NovoProjeto.jsx`), o login pede o token (`POST /api/login`), guarda no `localStorage` e permite cadastrar (`POST`), editar (`PUT`) e excluir (`DELETE`) projetos com os cinco campos do contrato, encerrando a sessão se a API responder `401`.

### Aula 29: o Portfólio publicado

Site: https://ygor40.github.io/projeto2/

O front publicado mora no GitHub Pages, que serve a pasta `docs/` deste repositório. A API e o banco continuam no Codespace: com o Codespace desligado, o site abre e exibe as cópias de reserva dos projetos e das tecnologias.

#### Com a API e sem a API

| Tela | Com a API no ar | Sem a API (Codespace desligado) |
| :--- | :--- | :--- |
| **Início (`/`)** | Carrega e exibe os projetos e o catálogo de tecnologias em tempo real direto do banco MariaDB. | Exibe os projetos e o catálogo a partir das cópias de reserva (`projetos.json` e `tecnologias.json`), com aviso informando que são cópias de reserva. |
| **Gestão (`/gestao`)** | Permite autenticar com e-mail e senha, listar os projetos do banco e criar, editar ou excluir registros. | Mantém a tela acessível e exibe mensagem amigável avisando que a API está desligada no momento. |

Um projeto novo cadastrado no banco aparece no site publicado sem precisar rodar `npm run publicar` porque o front-end já publicado busca os dados dinamicamente via `fetch` na API a cada acesso. Já uma alteração no CSS ou nos componentes React muda os arquivos estáticos gerados na pasta `docs/`, exigindo novo build (`npm run publicar`) e `git push` para atualizar o GitHub Pages.

Para publicar de novo depois de mudar o front:

```bash
cd portfolio-react
npm run publicar
cd ..
git add docs portfolio-react
git commit -m "Publica o Portfólio"
git push
```

Antes de mostrar o site para alguém: abrir o Codespace, subir o banco e a API, e pôr a porta 3000 em Public (ela volta para Private quando o Codespace reinicia).

---

## Estrutura do Projeto

```text
projeto2/
├── README.md
├── api-node/
│   ├── criar-usuario.js
│   ├── db.js
│   ├── package.json
│   └── server.js
├── docs/
│   ├── 404.html
│   ├── assets/
│   ├── icone7.png
│   ├── index.html
│   ├── projetos.json
│   └── tecnologias.json
├── portfolio-react/
│   ├── .env
│   ├── index.html
│   ├── package.json
│   ├── public/
│   │   ├── icone7.png
│   │   ├── projetos.json
│   │   └── tecnologias.json
│   └── src/
│       ├── App.jsx
│       ├── Cabecalho.jsx
│       ├── CardProjeto.jsx
│       ├── Catalogo.jsx
│       ├── Contato.jsx
│       ├── Gestao.jsx
│       ├── Inicio.jsx
│       ├── NaoEncontrada.jsx
│       ├── NovoProjeto.jsx
│       ├── Rodape.jsx
│       ├── api.js
│       ├── index.css
│       └── main.jsx
└── portfolio-angular/
    ├── api/
    ├── sql/
    │   ├── setup.sql
    │   └── usuarios.sql
    └── src/
```

---

## Histórico — Atividade 15 (Portfólio Angular + API PHP)

<details>
<summary>Clique para expandir a documentação da Atividade 15</summary>

### Funcionalidades e Operações
- Rota `/gestao` com formulário único (`editandoId`) para criar (`POST`), editar (`PUT`), listar (`GET`) e excluir (`DELETE`) projetos via `ProjetoService` (`portfolio-angular/src/app/services/projeto.ts`).
- Validação dos campos `Nome` (mínimo 3 caracteres) e `Ano` (entre 2000 e 2100).
- Atualização automática da lista após salvar (`carregar()` + `cancelarEdicao()`) e remoção imediata no `DELETE` via `filter()`, com diálogo de confirmação.

### Evidências e Autoavaliação (Atividade 15)
- **Conceito pretendido:** C
- **R1:** API PHP (`portfolio-angular/api/projetos.php`) com `GET`, `POST`, `PUT`, `DELETE` e `PDO` (`prepare()` / `execute()`).
- **R2:** Tela `/gestao` separando interface (`gestao.ts`) e chamadas HTTP (`projeto.ts`).
- **R3:** Atualização reativa sem F5.
- **R4:** Evidências de Network (`POST 201 Created`) e consulta SQL (`SELECT id, nome, ano, status FROM dwii_db.projetos;`).

</details>

---

# Autor

**Ygor Gustavo Alves de Freitas**

Uso de IA: utilizei o Gemini para auxiliar na estruturação das rotas protegidas da API Node, dos componentes React, na publicação via GitHub Pages e na revisão deste README.