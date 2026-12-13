const express = require("express");
const router = express.Router();
const controller = require("../controllers/teacherController");

router.get("/", controller.getTeachers);
router.post("/", controller.addTeacher);

module.exports = router;
