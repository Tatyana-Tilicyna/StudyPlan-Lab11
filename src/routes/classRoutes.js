const express = require("express");
const router = express.Router();
const controller = require("../controllers/classController");

router.get("/statistics", controller.getStatistics);
router.get("/", controller.getClasses);
router.post("/", controller.addClass);
router.put("/:id", controller.editClass);
router.delete("/:id", controller.removeClass);
router.patch("/:id/status", controller.changeStatus);

module.exports = router;