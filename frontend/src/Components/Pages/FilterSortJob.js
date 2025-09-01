import React, { useEffect, useRef } from "react";

export default function FilterSortJob({ filters, setFilters, onApply }) {
  const clearTriggered = useRef(false);
  
  const update = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });
  
  const clearFilters = () => {
    console.log("Clear clicked - setting flag and updating filters");
    clearTriggered.current = true;
    
    setFilters({
      q: "",
      job_type: "",
      location: "",
      tag: "",
      sort: "posting_date_desc"
    });
  };
  
  // Watch for filter changes and apply if clear was triggered
  useEffect(() => {
    if (clearTriggered.current) {
      console.log("Filters cleared, applying...");
      clearTriggered.current = false;
      if (onApply) {
        onApply();
      }
    }
  }, [filters, onApply]);

  const hasActiveFilters = () => {
    return filters.q || filters.job_type || filters.location || filters.tag || 
           (filters.sort && filters.sort !== "posting_date_desc");
  };

  return (
    <div className="bg-white rounded-2xl shadow p-4 flex flex-col md:flex-row gap-3">
      <input 
        className="border rounded-xl p-3 flex-1" 
        name="q" 
        placeholder="Search title or company" 
        value={filters.q || ""} 
        onChange={update} 
      />
      
      <select 
        className="border rounded-xl p-3" 
        name="job_type" 
        value={filters.job_type || ""} 
        onChange={update}
      >
        <option value="">All types</option>
        <option>Full-time</option>
        <option>Part-time</option>
        <option>Contract</option>
        <option>Internship</option>
      </select>
      
      <input 
        className="border rounded-xl p-3" 
        name="location" 
        placeholder="Location" 
        value={filters.location || ""} 
        onChange={update} 
      />
      
      <input 
        className="border rounded-xl p-3" 
        name="tag" 
        placeholder="Tag" 
        value={filters.tag || ""} 
        onChange={update} 
      />
      
      <select 
        className="border rounded-xl p-3" 
        name="sort" 
        value={filters.sort || "posting_date_desc"} 
        onChange={update}
      >
        <option value="posting_date_desc">Date: Newest</option>
        <option value="posting_date_asc">Date: Oldest</option>
      </select>
      
      <div className="flex gap-2">
        {hasActiveFilters() && (
          <button 
            type="button"
            onClick={clearFilters}
            className="px-4 py-2 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors"
          >
            Clear
          </button>
        )}
        
        <button 
          type="button"
          onClick={onApply} 
          className="px-4 py-2 rounded-xl bg-tangerine text-white hover:bg-opacity-90 transition-colors"
        >
          Apply
        </button>
      </div>
    </div>
  );
}