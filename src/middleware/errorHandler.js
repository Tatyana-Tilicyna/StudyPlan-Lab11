function errorHandler(error, req, res, next) {
    console.error(error);

    if (error.statusCode) {
        return res.status(error.statusCode).json({
            error: error.message
        });
    }

    if (error.code === "23505") {
        return res.status(409).json({
            error: "Такая запись уже существует"
        });
    }

    if (error.code === "23503") {
        return res.status(400).json({
            error: "Указанный предмет или преподаватель не существует"
        });
    }

    if (error.code === "23514" || error.code === "22P02") {
        return res.status(400).json({
            error: "Переданы некорректные данные"
        });
    }

    res.status(500).json({
        error: "Внутренняя ошибка сервера"
    });
}

module.exports = errorHandler;
