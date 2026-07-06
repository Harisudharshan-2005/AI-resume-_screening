const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    skills: { type: String },
    resumePath: { type: String },
    matchScore: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Candidate", candidateSchema);
