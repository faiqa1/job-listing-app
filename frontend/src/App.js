import React, { useEffect, useState } from "react";
import "./App.css";
import { getJobs, deleteJob } from "./api";
import AddEditJob from "./Components/Pages/AddEditJob";
import DeleteJob from "./Components/Pages/DeleteJob";
import FilterSortJob from "./Components/Pages/FilterSortJob";

function JobCard({ job, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 flex flex-col gap-2">
      <div className="flex justify-between items-start">
        <h3 className="text-lg font-semibold">{job.title}</h3>
        <div className="flex gap-2">
          <button onClick={() => onEdit(job)} className="px-3 py-1 rounded-xl border">Edit</button>
          <button onClick={() => onDelete(job)} className="px-3 py-1 rounded-xl bg-red-600 text-white">Delete</button>
        </div>
      </div>
      <div className="text-sm text-gray-700">{job.company} — {job.location}</div>
      <div className="text-xs">Type: <span className="font-medium">{job.job_type}</span></div>
      <div className="flex flex-wrap gap-2 mt-1">
        {(job.tags || "").split(",").filter(Boolean).map((t, i) => (
          <span key={i} className="text-xs px-2 py-1 rounded-full bg-ivory border">{t}</span>
        ))}
      </div>
      <div className="text-xs text-gray-500 mt-2">Posted: {new Date(job.posting_date).toLocaleString()}</div>
    </div>
  );
}

export default function App() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ sort: "posting_date_desc" });
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [current, setCurrent] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const load = async (filtersToUse = null) => {
    setLoading(true);
    try {
      const currentFilters = filtersToUse || filters;
      const { data } = await getJobs(currentFilters);
      setJobs(data);
    } catch (e) {
      setMessage("Failed to fetch jobs.");
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    load(filters);
  };

  useEffect(() => { 
    load(); 
  }, []);

  const openAdd = () => { setCurrent(null); setModalOpen(true); };
  const onEdit = (job) => { setCurrent(job); setModalOpen(true); };
  const onDelete = (job) => { setCurrent(job); setDeleteOpen(true); };

  const confirmDelete = async () => {
    try {
      await deleteJob(current.id);
      setDeleteOpen(false);
      setCurrent(null);
      await load();
      setMessage("Job deleted.");
      setTimeout(() => setMessage(""), 1500);
    } catch {
      setMessage("Delete failed.");
    }
  };

  return (
    <div className="min-h-screen">
      <header className="bg-greenBrand text-white p-5">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Job Arena</h1>
          <button onClick={openAdd} className="px-4 py-2 rounded-xl bg-tangerine text-black">Add Job</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-5 space-y-4">
        <FilterSortJob filters={filters} setFilters={setFilters} onApply={handleApply} />
        
        {message && <div className="p-3 rounded-xl bg-ivory border">{message}</div>}
        
        {loading ? <div>Loading...</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(j => <JobCard key={j.id} job={j} onEdit={onEdit} onDelete={onDelete} />)}
          </div>
        )}
      </main>

      <AddEditJob open={modalOpen} onClose={() => setModalOpen(false)} onSaved={load} initial={current} />
      <DeleteJob open={deleteOpen} onClose={() => setDeleteOpen(false)} onConfirm={confirmDelete} />
    </div>
  );
}