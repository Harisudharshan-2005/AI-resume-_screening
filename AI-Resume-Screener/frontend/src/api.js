import axios from "axios";

const API = axios.create({ baseURL: "http://localhost:5000/api" });

export const uploadResume = (formData) => API.post("/upload-resume", formData);
export const uploadJob = (data) => API.post("/upload-job", data);
export const getCandidates = () => API.get("/candidates");
export const rankCandidates = () => API.get("/rank-candidates");
export const getJobs = () => API.get("/jobs");
