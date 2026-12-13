const Class = require("../models/class");

async function getClasses(req, res, next) {
    try {
        const { date, status } = req.query;

        if (date && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({
                error: "Неверный формат даты. Используйте ГГГГ-ММ-ДД"
            });
        }

        if (status && !["Предстоит", "Выполнено"].includes(status)) {
            return res.status(400).json({
                error: "Недопустимый статус занятия"
            });
        }

        const classes = await Class.getAllClasses(date, status);
        res.json(classes);
    } catch (error) {
        next(error);
    }
}

async function addClass(req, res, next) {
    try {
        const {
            title,
            class_date,
            start_time,
            end_time,
            description,
            classroom,
            subject_id,
            teacher_id
        } = req.body;

        if (!title || !title.trim() || !class_date || !start_time || !end_time) {
            return res.status(400).json({
                error: "Название, дата и время начала и окончания обязательны"
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(class_date) ||
            isNaN(Date.parse(class_date + "T00:00:00Z")) ||
            new Date(class_date + "T00:00:00Z").toISOString().slice(0, 10) !== class_date) {
            return res.status(400).json({
                error: "Некорректная дата"
            });
        }

        if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(start_time) ||
            !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(end_time)) {
            return res.status(400).json({
                error: "Некорректный формат времени"
            });
        }

        if (start_time >= end_time) {
            return res.status(400).json({
                error: "Время окончания должно быть позже времени начала"
            });
        }

        const newClass = await Class.createClass({
            title: title.trim(),
            class_date,
            start_time,
            end_time,
            description,
            classroom,
            subject_id,
            teacher_id
        });

        res.status(201).json(newClass);
    } catch (error) {
        next(error);
    }
}

async function editClass(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Некорректный ID занятия" });
        }

        const {
            title,
            class_date,
            start_time,
            end_time
        } = req.body;

        if (!title || !title.trim() || !class_date || !start_time || !end_time) {
            return res.status(400).json({
                error: "Название, дата и время начала и окончания обязательны"
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(class_date) ||
            isNaN(Date.parse(class_date + "T00:00:00Z")) ||
            new Date(class_date + "T00:00:00Z").toISOString().slice(0, 10) !== class_date) {
            return res.status(400).json({ error: "Некорректная дата" });
        }

        if (!/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(start_time) ||
            !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(end_time) ||
            start_time >= end_time) {
            return res.status(400).json({
                error: "Проверьте время начала и окончания занятия"
            });
        }

        const updatedClass = await Class.updateClass(id, req.body);

        if (!updatedClass) {
            return res.status(404).json({ error: "Занятие не найдено" });
        }

        res.json(updatedClass);
    } catch (error) {
        next(error);
    }
}

async function removeClass(req, res, next) {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Некорректный ID занятия" });
        }

        const deletedClass = await Class.deleteClass(id);

        if (!deletedClass) {
            return res.status(404).json({ error: "Занятие не найдено" });
        }

        res.json({ message: "Занятие удалено", class: deletedClass });
    } catch (error) {
        next(error);
    }
}

async function changeStatus(req, res, next) {
    try {
        const id = Number(req.params.id);
        const { status } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Некорректный ID занятия" });
        }

        if (!["Предстоит", "Выполнено"].includes(status)) {
            return res.status(400).json({ error: "Недопустимый статус занятия" });
        }

        const updatedClass = await Class.updateStatus(id, status);

        if (!updatedClass) {
            return res.status(404).json({ error: "Занятие не найдено" });
        }

        res.json(updatedClass);
    } catch (error) {
        next(error);
    }
}

async function getStatistics(req, res, next) {
    try {
        const { date } = req.query;

        if (!date) {
            return res.status(400).json({
                error: "Укажите дату для расчёта статистики"
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date) ||
            isNaN(Date.parse(date + "T00:00:00Z")) ||
            new Date(date + "T00:00:00Z").toISOString().slice(0, 10) !== date) {
            return res.status(400).json({ error: "Некорректная дата" });
        }

        const statistics = await Class.getDailyStatistics(date);
        res.json(statistics);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getClasses,
    addClass,
    editClass,
    removeClass,
    changeStatus,
    getStatistics
};
