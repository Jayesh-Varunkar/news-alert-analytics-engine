const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
    const errorCode = err.code || 'INTERNAL_SERVER_ERROR';

    res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message: err.message || 'Something went wrong',
            details: err.details || (process.env.NODE_ENV === 'development' ? err.stack : undefined)
        }
    });
};

module.exports = errorHandler;
