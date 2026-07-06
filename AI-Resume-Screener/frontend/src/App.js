import React from "react";
import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import CandidatePage from "./pages/CandidatePage";
import AdminPage from "./pages/AdminPage";

export default function App() {
  return (
    <Router>
      <nav className="bg-indigo-700 text-white px-6 py-4 flex gap-6 items-center shadow-md">
        <span className="font-bold text-xl tracking-wide">🤖 AI Resume Screener</span>
        <Link to="/" className="hover:underline text-sm font-medium">Candidate Portal</Link>
        <Link to="/admin" className="hover:underline text-sm font-medium">Admin Panel</Link>
      </nav>
      <div className="max-w-5xl mx-auto p-6">
        <Routes>
          <Route path="/" element={<CandidatePage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
    </Router>
  );
}
