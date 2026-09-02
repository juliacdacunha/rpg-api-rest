const {
  listPersonagens,
  getPersonagemById,
  createPersonagem,
  updatePersonagem,
  patchPersonagem,
  deletePersonagem
} = require('../services/personagens.service');
const { validatePersonagem, validateId, sanitizeString } = require('../validators/personagens.validator');

function handleErrorResponse(res, status, message, details = []) {
  return res.status(status).json({
    erro: message,
    ...(details.length > 0 ? { detalhes: details } : {}),
    ...(details.length === 0 && status === 500 ? { mensagem: 'Erro interno do servidor.' } : {})
  });
}

async function index(req, res, next) {
  try {
    const { search } = req.query;
    const personagens = listPersonagens(search || '');
    return res.status(200).json(personagens);
  } catch (error) {
    next(error);
  }
}

async function show(req, res, next) {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.isValid) {
      return handleErrorResponse(res, 400, 'Requisição inválida', [idValidation.message]);
    }

    const personagem = getPersonagemById(idValidation.value);
    if (!personagem) {
      return handleErrorResponse(res, 404, 'Personagem não encontrado', ['Nenhum personagem encontrado para o ID informado.']);
    }

    return res.status(200).json(personagem);
  } catch (error) {
    next(error);
  }
}

async function create(req, res, next) {
  try {
    const validation = validatePersonagem(req.body);
    if (!validation.isValid) {
      return handleErrorResponse(res, 400, 'Dados inválidos', validation.errors);
    }

    const data = {
      ...validation.data,
      nome: sanitizeString(validation.data.nome),
      classe: sanitizeString(validation.data.classe),
      raca: sanitizeString(validation.data.raca),
      caminho: sanitizeString(validation.data.caminho),
      descricao: sanitizeString(validation.data.descricao)
    };

    const personagem = createPersonagem(data);
    return res.status(201).json(personagem);
  } catch (error) {
    next(error);
  }
}

async function update(req, res, next) {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.isValid) {
      return handleErrorResponse(res, 400, 'Requisição inválida', [idValidation.message]);
    }

    const validation = validatePersonagem(req.body);
    if (!validation.isValid) {
      return handleErrorResponse(res, 400, 'Dados inválidos', validation.errors);
    }

    const existing = getPersonagemById(idValidation.value);
    if (!existing) {
      return handleErrorResponse(res, 404, 'Personagem não encontrado', ['Nenhum personagem encontrado para o ID informado.']);
    }

    const data = {
      ...validation.data,
      nome: sanitizeString(validation.data.nome),
      classe: sanitizeString(validation.data.classe),
      raca: sanitizeString(validation.data.raca),
      caminho: sanitizeString(validation.data.caminho),
      descricao: sanitizeString(validation.data.descricao)
    };

    const personagem = updatePersonagem(idValidation.value, data);
    return res.status(200).json(personagem);
  } catch (error) {
    next(error);
  }
}

async function patch(req, res, next) {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.isValid) {
      return handleErrorResponse(res, 400, 'Requisição inválida', [idValidation.message]);
    }

    if (!req.body || Object.keys(req.body).length === 0) {
      return handleErrorResponse(res, 400, 'Dados inválidos', ['O body da requisição não pode estar vazio.']);
    }

    if (Object.prototype.hasOwnProperty.call(req.body, 'id')) {
      return handleErrorResponse(res, 400, 'Dados inválidos', ['O campo id não pode ser alterado.']);
    }

    const allowedFields = ['nome', 'classe', 'raca', 'caminho', 'descricao', 'nivel'];
    const invalidFields = Object.keys(req.body).filter((field) => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
      return handleErrorResponse(res, 400, 'Dados inválidos', [`Campos inválidos: ${invalidFields.join(', ')}.`]);
    }

    const validation = validatePersonagem(req.body, { partial: true });
    if (!validation.isValid) {
      return handleErrorResponse(res, 400, 'Dados inválidos', validation.errors);
    }

    const existing = getPersonagemById(idValidation.value);
    if (!existing) {
      return handleErrorResponse(res, 404, 'Personagem não encontrado', ['Nenhum personagem encontrado para o ID informado.']);
    }

    const sanitizedBody = {};
    Object.entries(req.body).forEach(([key, value]) => {
      if (key === 'nivel') {
        sanitizedBody[key] = Number(value);
      } else {
        sanitizedBody[key] = sanitizeString(value);
      }
    });

    const personagem = patchPersonagem(idValidation.value, sanitizedBody);
    return res.status(200).json(personagem);
  } catch (error) {
    next(error);
  }
}

async function remove(req, res, next) {
  try {
    const idValidation = validateId(req.params.id);
    if (!idValidation.isValid) {
      return handleErrorResponse(res, 400, 'Requisição inválida', [idValidation.message]);
    }

    const existing = getPersonagemById(idValidation.value);
    if (!existing) {
      return handleErrorResponse(res, 404, 'Personagem não encontrado', ['Nenhum personagem encontrado para o ID informado.']);
    }

    const deleted = deletePersonagem(idValidation.value);
    if (!deleted) {
      return handleErrorResponse(res, 500, 'Erro interno do servidor', ['Não foi possível remover o personagem.']);
    }

    return res.status(200).json({
      mensagem: 'Personagem removido com sucesso.',
      id: idValidation.value
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  index,
  show,
  create,
  update,
  patch,
  remove
};
