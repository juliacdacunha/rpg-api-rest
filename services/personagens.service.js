const { db } = require('../database/database');

function listPersonagens(search = '') {
  if (search && search.trim() !== '') {
    const selectStmt = db.prepare(`
      SELECT * FROM personagens
      WHERE nome LIKE ?
      ORDER BY nome COLLATE NOCASE ASC
    `);
    return selectStmt.all(`%${search.trim()}%`);
  }

  const selectStmt = db.prepare(`
    SELECT * FROM personagens
    ORDER BY id ASC
  `);

  return selectStmt.all();
}

function getPersonagemById(id) {
  const stmt = db.prepare(`SELECT * FROM personagens WHERE id = ?`);
  return stmt.get(id);
}

function createPersonagem(data) {
  const stmt = db.prepare(`
    INSERT INTO personagens (nome, classe, raca, caminho, descricao, nivel)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    data.nome,
    data.classe,
    data.raca,
    data.caminho,
    data.descricao,
    data.nivel
  );

  return getPersonagemById(result.lastInsertRowid);
}

function updatePersonagem(id, data) {
  const stmt = db.prepare(`
    UPDATE personagens
    SET nome = ?, classe = ?, raca = ?, caminho = ?, descricao = ?, nivel = ?
    WHERE id = ?
  `);

  stmt.run(
    data.nome,
    data.classe,
    data.raca,
    data.caminho,
    data.descricao,
    data.nivel,
    id
  );

  return getPersonagemById(id);
}

function patchPersonagem(id, data) {
  const existing = getPersonagemById(id);
  if (!existing) {
    return null;
  }

  const updatedData = {
    ...existing,
    ...data
  };

  const patchTransaction = db.transaction((payload) => {
    const stmt = db.prepare(`
      UPDATE personagens
      SET nome = ?, classe = ?, raca = ?, caminho = ?, descricao = ?, nivel = ?
      WHERE id = ?
    `);

    stmt.run(
      payload.nome,
      payload.classe,
      payload.raca,
      payload.caminho,
      payload.descricao,
      payload.nivel,
      payload.id
    );

    return getPersonagemById(payload.id);
  });

  return patchTransaction(updatedData);
}

function deletePersonagem(id) {
  const stmt = db.prepare(`DELETE FROM personagens WHERE id = ?`);
  const result = stmt.run(id);
  return result.changes > 0;
}

module.exports = {
  listPersonagens,
  getPersonagemById,
  createPersonagem,
  updatePersonagem,
  patchPersonagem,
  deletePersonagem
};
