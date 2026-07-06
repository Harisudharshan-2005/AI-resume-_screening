import React, { useState, useEffect } from "react";
import { uploadJob, getCandidates, rankCandidates } from "../api";

function ScoreBadge({ score }) {
  const color =
    score >= 70 ? "bg-green-100 text-green-700" :
    score >= 40 ? "bg-yellow-100 text-yellow-700" :
    "bg-red-100 text-red-600";
  return (
    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${color}`}>
      {score.toFixed(1)}%
    </span>
  );
}

function ProgressBar({ score }) {
  const color = score >= 70 ? "bg-green-500" : score >= 40 ? "bg-yellow-400" : "bg-red-400";
  return (
    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
      <div className={`${color} h-2 rounded-full transition-all`} style={{ width: `${score}%` }} />
    </div>
  );
}

export default function AdminPage() {
  const [job, setJob] = useState({ title: "", description: "" });
  const [candidates, setCandidates] = useState([]);
  const [jobStatus, setJobStatus] = useState("");
  const [rankStatus, setRankStatus] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCandidates();
  }, []);

  const fetchCandidates = async () => {
    try {
      const res = await getCandidates();
      setCandidates(res.data);
    } catch {}
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      await uploadJob(job);
      setJobStatus("✅ Job description saved!");
      setJob({ title: "", description: "" });
    } catch (err) {
      setJobStatus("❌ Failed: " + (err.response?.data?.error || err.message));
    }
  };

  const handleRank = async () => {
    setLoading(true);
    setRankStatus("⏳ Running AI analysis...");
    try {
      const res = await rankCandidates();
      setCandidates(res.data);
      setRankStatus("✅ Candidates ranked successfully!");
    } catch (err) {
      setRankStatus("❌ " + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = () => {
    const header = "Rank,Name,Email,Skills,Match Score\n";
    const rows = candidates
      .map((c, i) => `${i + 1},${c.name},${c.email},"${c.skills || ""}",${c.matchScore}%`)
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "ranked_candidates.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-8 mt-6">
      {/* Job Description Upload */}
      <div className="bg-white rounded-2xl shadow p-8">
        <h2 className="text-2xl font-bold text-indigo-700 mb-6">📋 Post Job Description</h2>
        <form onSubmit={handleJobSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Senior Python Developer"
              value={job.title}
              onChange={(e) => setJob({ ...job, title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Job Description</label>
            <textarea
              required
              rows={5}
              placeholder="Paste the full job description here..."
              value={job.description}
              onChange={(e) => setJob({ ...job, description: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
          <button
            type="submit"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-2 rounded-lg transition"
          >
            Save Job Description
          </button>
          {jobStatus && (
            <p className={`text-sm font-medium ${jobStatus.startsWith("✅") ? "text-green-600" : "text-red-500"}`}>
              {jobStatus}
            </p>
          )}
        </form>
      </div>

      {/* Ranking Controls */}
      <div className="bg-white rounded-2xl shadow p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <h2 className="text-2xl font-bold text-indigo-700">🏆 Candidate Rankings</h2>
          <div className="flex gap-3">
            <button
              onClick={handleRank}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 text-white font-semibold px-5 py-2 rounded-lg transition disabled:opacity-50"
            >
              {loading ? "Analyzing..." : "⚡ Run AI Ranking"}
            </button>
            {candidates.length > 0 && (
              <button
                onClick={downloadCSV}
                className="bg-gray-700 hover:bg-gray-800 text-white font-semibold px-5 py-2 rounded-lg transition"
              >
                ⬇ Download CSV
              </button>
            )}
          </div>
        </div>

        {rankStatus && (
          <p className={`text-sm font-medium mb-4 ${rankStatus.startsWith("✅") ? "text-green-600" : rankStatus.startsWith("⏳") ? "text-blue-500" : "text-red-500"}`}>
            {rankStatus}
          </p>
        )}

        {candidates.length === 0 ? (
          <p className="text-gray-400 text-center py-10">No candidates yet. Waiting for applications.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-indigo-50 text-indigo-700 text-left">
                  <th className="px-4 py-3 rounded-tl-lg">Rank</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Skills</th>
                  <th className="px-4 py-3">Match Score</th>
                  <th className="px-4 py-3 rounded-tr-lg">Progress</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c, i) => (
                  <tr key={c._id} className="border-b hover:bg-gray-50 transition">
                    <td className="px-4 py-3 font-bold text-indigo-600">#{i + 1}</td>
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-gray-500">{c.email}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-xs truncate">{c.skills || "—"}</td>
                    <td className="px-4 py-3"><ScoreBadge score={c.matchScore} /></td>
                    <td className="px-4 py-3 w-40"><ProgressBar score={c.matchScore} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
