const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, 'personagens.db');
const db = new Database(dbPath);

function initializeDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS personagens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      classe TEXT NOT NULL,
      raca TEXT NOT NULL,
      caminho TEXT NOT NULL,
      descricao TEXT NOT NULL,
      nivel INTEGER NOT NULL
    );
  `);

  const personagensIniciais = [
    {
      nome: 'Impulso Sombrio',
      classe: 'Feiticeiro',
      raca: 'Draconato',
      caminho: 'Impulso Sombrio',
      descricao: 'Um draconato carregado de magia infernal que duvida de cada impulso antes de agir.',
      nivel: 7
    },
    {
      nome: 'Shadowheart',
      classe: 'Paladina',
      raca: 'Meio-elfa',
      caminho: 'Shar',
      descricao: 'Uma paladina de fé e mistério, guiada pela escuridão reverenciada em silêncio.',
      nivel: 6
    },
    {
      nome: 'Wyll',
      classe: 'Bruxo',
      raca: 'Humano',
      caminho: 'Salvador dos Tieflings',
      descricao: 'Um bruxo determinado a proteger os inocentes e enfrentar a corrupção de frente.',
      nivel: 5
    }
  ];

  const selectStmt = db.prepare(`SELECT nome FROM personagens WHERE nome = ?`);
  const insertStmt = db.prepare(`
    INSERT INTO personagens (nome, classe, raca, caminho, descricao, nivel)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const personagem of personagensIniciais) {
    const existente = selectStmt.get(personagem.nome);
    if (!existente) {
      insertStmt.run(
        personagem.nome,
        personagem.classe,
        personagem.raca,
        personagem.caminho,
        personagem.descricao,
        personagem.nivel
      );
    }
  }

  return db;
}

module.exports = {
  db,
  initializeDatabase
};
