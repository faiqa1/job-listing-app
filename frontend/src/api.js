import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_BASE || "http://localhost:5000/api",
});

export const getJobs = (params = {}) => api.get("/jobs", { params });
export const getJob = (id) => api.get(`/jobs/${id}`);
export const createJob = (payload) => api.post("/jobs", payload);
export const updateJob = (id, payload) => api.put(`/jobs/${id}`, payload);
export const deleteJob = (id) => api.delete(`/jobs/${id}`);
export const deleteAllJobs = () => api.delete("/jobs");

export default api;
