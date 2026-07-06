const express = require("express");
const router = express.Router();
const Job = require("../models/Job");

// POST /api/upload-job
router.post("/upload-job", async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title || !description)
      return res.status(400).json({ error: "Title and description required" });

    const job = await Job.create({ title, description });
    res.status(201).json({ message: "Job description saved", job });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/jobs
router.get("/jobs", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
