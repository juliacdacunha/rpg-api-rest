# Demake de Baldur's Gate 3

## Objetivo

Este projeto acadêmico combina uma API REST com SQLite, melhorando a compreensão de arquitetura web, persistência relacional, validação, sanitização e consumo de API com JavaScript puro.

## Tecnologias

- Node.js
- Express
- JavaScript
- better-sqlite3
- SQLite
- HTML5
- CSS3
- Tailwind CSS
- Fetch API

## Como instalar

```bash
npm install
```

## Como executar

```bash
npm start
```

Ou em modo de desenvolvimento:

```bash
npm run dev
```

## Como o SQLite funciona

O banco SQLite é criado automaticamente ao iniciar a aplicação. A conexão é feita com `better-sqlite3` e a tabela `personagens` é gerada com `CREATE TABLE IF NOT EXISTS`. Os dados iniciais são inseridos apenas quando ainda não existem, evitando duplicações ao reiniciar o servidor.

## Endpoints

- `POST /api/personagens`
- `GET /api/personagens`
- `GET /api/personagens/:id`
- `PUT /api/personagens/:id`
- `PATCH /api/personagens/:id`
- `DELETE /api/personagens/:id`

## Exemplos de requisições

### Criar personagem

```http
POST http://localhost:3000/api/personagens
Content-Type: application/json

{
  "nome": "Gale",
  "classe": "Mago",
  "raca": "Humano",
  "caminho": "Conhecimento",
  "descricao": "Um estudioso poderoso.",
  "nivel": 5
}
```

### Listar personagens

```http
GET http://localhost:3000/api/personagens
```

### Buscar por nome

```http
GET http://localhost:3000/api/personagens?search=wyll
```

## Como testar o client.http

Abra o arquivo `client.http` no VS Code com a extensão REST Client e execute as requisições. Os cenários incluem sucesso e erro para validação, busca, atualização e exclusão.

## Proteção contra SQL Injection

Todas as consultas que recebem dados externos usam `db.prepare()` com parâmetros em vez de concatenação de strings. O projeto evita qualquer uso de template literals em SQL com entrada do usuário e utiliza prepared statements para consulta, inserção, atualização e remoção.

## Estrutura do projeto

```text
/
├── server.js
├── package.json
├── .gitignore
├── README.md
├── client.http
├── database/
│   └── database.js
├── routes/
│   └── personagens.routes.js
├── controllers/
│   └── personagens.controller.js
├── services/
│   └── personagens.service.js
├── validators/
│   └── personagens.validator.js
├── public/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── app.js
├── data/
│   └── .gitkeep
└── node_modules/
```

## Explicação resumida do gameplay

O jogador escolhe um dos três caminhos. Cada jornada começa com um combate simples, seguida por três testes com dado D20 e CD específica. Se o personagem obtiver dois ou três sucessos, ele evita o boss. Com zero ou um sucesso, o boss aparece e o combate final segue uma lógica simples de HP e dano aleatório. O resultado final é exibido ao final da jornada.
