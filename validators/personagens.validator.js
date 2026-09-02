function sanitizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value.trim();
}

function validateId(id) {
  if (id === undefined || id === null || String(id).trim() === '') {
    return {
      isValid: false,
      value: null,
      message: 'O ID deve ser um número inteiro positivo.'
    };
  }

  const parsed = Number(id);

  if (!Number.isInteger(parsed) || parsed <= 0) {
    return {
      isValid: false,
      value: null,
      message: 'O ID deve ser um número inteiro positivo.'
    };
  }

  return {
    isValid: true,
    value: parsed,
    message: ''
  };
}

function validatePersonagem(payload, options = {}) {
  const partial = Boolean(options.partial);
  const data = payload && typeof payload === 'object' ? payload : {};
  const errors = [];
  const sanitized = {};

  const fields = [
    { key: 'nome', label: 'nome', minLength: 2 },
    { key: 'classe', label: 'classe', minLength: 2 },
    { key: 'raca', label: 'raca', minLength: 2 },
    { key: 'caminho', label: 'caminho', minLength: 2 },
    { key: 'descricao', label: 'descrição', minLength: 10 }
  ];

  fields.forEach(({ key, label, minLength }) => {
    const hasValue = Object.prototype.hasOwnProperty.call(data, key);
    if (!partial || hasValue) {
      const value = sanitizeString(data[key]);
      if (value === '') {
        errors.push(`O campo ${label} é obrigatório.`);
        return;
      }

      if (value.length < minLength) {
        errors.push(`O campo ${label} deve ter pelo menos ${minLength} caracteres.`);
        return;
      }

      sanitized[key] = value;
    }
  });

  if (!partial || Object.prototype.hasOwnProperty.call(data, 'nivel')) {
    if (data.nivel === undefined || data.nivel === null || data.nivel === '') {
      errors.push('O campo nivel é obrigatório.');
    } else if (!Number.isInteger(Number(data.nivel)) || Number(data.nivel) <= 0) {
      errors.push('O campo nivel deve ser um número inteiro positivo.');
    } else {
      sanitized.nivel = Number(data.nivel);
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: sanitized
  };
}

module.exports = {
  sanitizeString,
  validateId,
  validatePersonagem
};
