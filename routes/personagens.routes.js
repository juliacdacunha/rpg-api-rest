const express = require('express');
const { index, show, create, update, patch, remove } = require('../controllers/personagens.controller');

const router = express.Router();

router.get('/api/personagens', index);
router.get('/api/personagens/:id', show);
router.post('/api/personagens', create);
router.put('/api/personagens/:id', update);
router.patch('/api/personagens/:id', patch);
router.delete('/api/personagens/:id', remove);

module.exports = router;
