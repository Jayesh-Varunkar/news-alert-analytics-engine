/**
 * Custom Operational Application Error Class
 */
class AppError extends Error {
    /**
     * @param {string} message - Error description
     * @param {number} statusCode - HTTP status code (e.g. 400, 404, 500)
     * @param {string} code - Machine-readable error code constant (e.g. 'VALIDATION_ERROR')
     * @param {any} [details=null] - Object containing additional validation/execution metadata
     */
    constructor(message, statusCode, code = 'INTERNAL_SERVER_ERROR', details = null) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;
