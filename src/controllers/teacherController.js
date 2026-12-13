const Teacher = require("../models/teacher");

async function getTeachers(req, res, next) {
    try {
        const teachers = await Teacher.getAllTeachers();
        res.json(teachers);
    } catch (error) {
        next(error);
    }
}

async function addTeacher(req, res, next) {
    try {
        const { full_name, email } = req.body;

        if (!full_name || !full_name.trim()) {
            return res.status(400).json({
                error: "ФИО преподавателя обязательно"
            });
        }

        const teacher = await Teacher.createTeacher(
            full_name.trim(),
            email
        );

        res.status(201).json(teacher);
    } catch (error) {
        next(error);
    }
}

module.exports = {
    getTeachers,
    addTeacher
};
