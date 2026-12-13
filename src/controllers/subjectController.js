const Subject = require("../models/subject");

async function getSubjects(req, res, next) {
    try {
        const subjects = await Subject.getAllSubjects();
        res.json(subjects);
    } catch (error) {
        next(error);
    }
}

async function addSubject(req, res, next) {
    try {
        const { name, description } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                error: "Название предмета обязательно"
            });
        }

        const subject = await Subject.createSubject(
            name.trim(),
            description
        );

        res.status(201).json(subject);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getSubjects,
    addSubject
};
