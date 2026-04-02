export const successResponse = (res, message, data = {}, statusCode = 200, extra = {}
) => {
    return res.status(statusCode).json({
        success: true,
        message,
        data,
        ...extra
    });
};

export const errorResponse = (res, message, statusCode = 500, error = null) => {
    return res.status(statusCode).json({
        success: false,
        message,
        error: error?.message || error
    });
};