const express = require("express");
const router = express.Router();
const controller = require("../controllers/subjectController");

router.get("/", controller.getSubjects);
router.post("/", controller.addSubject);

module.exports = router;
