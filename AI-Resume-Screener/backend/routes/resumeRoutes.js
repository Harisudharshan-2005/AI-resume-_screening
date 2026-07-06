const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { spawn } = require("child_process");
const fs = require("fs");
const Candidate = require("../models/Candidate");
const Job = require("../models/Job");

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = [".pdf", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    allowed.includes(ext) ? cb(null, true) : cb(new Error("Only PDF/DOCX allowed"));
  },
});

// POST /api/upload-resume
router.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    const { name, email, skills } = req.body;
    if (!req.file) return res.status(400).json({ error: "Resume file required" });

    const candidate = await Candidate.create({
      name,
      email,
      skills,
      resumePath: req.file.filename,
    });
    res.status(201).json({ message: "Resume uploaded", candidate });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/candidates
router.get("/candidates", async (req, res) => {
  try {
    const candidates = await Candidate.find().sort({ matchScore: -1 });
    res.json(candidates);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/rank-candidates
router.get("/rank-candidates", async (req, res) => {
  try {
    const job = await Job.findOne().sort({ createdAt: -1 });
    if (!job) return res.status(404).json({ error: "No job description found" });

    const candidates = await Candidate.find();
    if (!candidates.length) return res.status(404).json({ error: "No candidates found" });

    const uploadsDir = path.join(__dirname, "../uploads");
    
    const validCandidates = candidates.filter((c) => {
      const filePath = path.join(uploadsDir, c.resumePath);
      const exists = fs.existsSync(filePath);
      if (!exists) console.warn(`Resume not found: ${filePath}`);
      return exists;
    });
    
    if (!validCandidates.length) return res.status(404).json({ error: "No valid resume files found" });

    const validFiles = validCandidates.map((c) => path.join(uploadsDir, c.resumePath));
    console.log("Ranking", validFiles.length, "resumes against job:", job.title);

    const aiScriptPath = path.join(__dirname, "../../ai_model/resume_matcher.py");

    const pyProcess = spawn("python", [
      aiScriptPath,
      job.description,
      ...validFiles,
    ]);

    let output = "";
    let errorOutput = "";

    pyProcess.stdout.on("data", (data) => (output += data.toString()));
    pyProcess.stderr.on("data", (data) => (errorOutput += data.toString()));

    pyProcess.on("close", async (code) => {
      if (code !== 0) {
        console.error("Python script error:", errorOutput);
        return res.status(500).json({ error: "AI processing failed", details: errorOutput });
      }
      try {
        const scores = JSON.parse(output.trim());
        console.log("Parsed scores:", scores, "for", validCandidates.length, "candidates");
        
        if (scores.length !== validCandidates.length) {
          return res.status(500).json({ 
            error: "Score count mismatch", 
            details: `Expected ${validCandidates.length} scores, got ${scores.length}` 
          });
        }
        
        const updates = validCandidates.map((c, i) =>
          Candidate.findByIdAndUpdate(c._id, { matchScore: scores[i] }, { new: true })
        );
        const updated = await Promise.all(updates);
        const ranked = updated.sort((a, b) => b.matchScore - a.matchScore);
        console.log("Updated candidates:", ranked.map(c => ({ name: c.name, score: c.matchScore })));
        res.json(ranked);
      } catch (e) {
        console.error("JSON parsing error:", e.message, "Output was:", output);
        res.status(500).json({ error: "Failed to parse AI output", details: output, parseError: e.message });
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
