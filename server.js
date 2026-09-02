const express = require('express');
const path = require('path');
const { initializeDatabase } = require('./database/database');
const personagensRoutes = require('./routes/personagens.routes');

const app = express();
const PORT = process.env.PORT || 3000;

initializeDatabase();

app.use(express.json({ limit: '1mb' }));
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.static(path.join(__dirname, 'public')));
app.use(personagensRoutes);

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) {
    return next(err);
  }

  return res.status(500).json({
    erro: 'Erro interno do servidor',
    mensagem: 'Não foi possível processar a requisição.'
  });
});

app.use((req, res) => {
  res.status(404).json({
    erro: 'Rota não encontrada',
    mensagem: 'A rota solicitada não existe.'
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
