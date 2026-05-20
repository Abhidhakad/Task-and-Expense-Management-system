const ApiError = require('../utils/ApiError');

const validate = (schema, property = 'body') => {
  return (req, _res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const messages = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message.replace(/"/g, ''),
      }));
      throw ApiError.unprocessable('Validation failed', messages);
    }

    req[property] = value;
    next();
  };
};

module.exports = validate;
