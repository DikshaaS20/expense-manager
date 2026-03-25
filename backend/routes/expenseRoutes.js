const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");

// CREATE
router.post("/", async (req, res) => {
    const exp = new Expense(req.body);
    await exp.save();
    res.json(exp);
});

// READ
router.get("/", async (req, res) => {
    const data = await Expense.find();
    res.json(data);
});

// UPDATE
router.put("/:id", async (req, res) => {
    const updated = await Expense.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true }
    );
    res.json(updated);
});

// DELETE
router.delete("/:id", async (req, res) => {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
});

module.exports = router;