/**
 * Generic request validation middleware using Joi
 * @param {object} schema - Joi Schema to validate against
 * @param {string} source - Request object property to read ('body', 'query', 'params')
 */
const AppError = require('../utils/appError');

const validate = (schema, source = 'body') => (req, res, next) => {
    const { value, error } = schema.validate(req[source], { abortEarly: false, errors: { label: 'key' } });

    if (error) {
        const details = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
        }));
        return next(new AppError('Validation failed', 400, 'VALIDATION_ERROR', details));
    }

    req[source] = value;
    next();
};

module.exports = validate;
