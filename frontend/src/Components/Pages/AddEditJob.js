import React, { useState, useEffect } from "react";
import { createJob, updateJob } from "../../api";

export default function AddEditJob({ open, onClose, onSaved, initial }) {
  const [form, setForm] = useState({
    title: "", 
    company: "", 
    location: "", 
    job_type: "Full-time", 
    tags: ""
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tagList, setTagList] = useState([]);

  useEffect(() => {
    if (initial) {
      const initialForm = {
        title: initial.title || "",
        company: initial.company || "",
        location: initial.location || "",
        job_type: initial.job_type || "Full-time",
        tags: initial.tags || ""
      };
      setForm(initialForm);
      
      // Parse existing tags into array
      if (initial.tags) {
        const existingTags = initial.tags.split(",").map(tag => tag.trim()).filter(Boolean);
        setTagList(existingTags);
        setTagInput("");
      } else {
        setTagList([]);
        setTagInput("");
      }
    } else {
      // Reset form for new job
      setForm({
        title: "", 
        company: "", 
        location: "", 
        job_type: "Full-time", 
        tags: ""
      });
      setTagList([]);
      setTagInput("");
    }
    setErrors({});
    setError("");
  }, [initial, open]);

  // Update form.tags whenever tagList changes
  useEffect(() => {
    setForm(prev => ({
      ...prev,
      tags: tagList.join(",")
    }));
  }, [tagList]);

  if (!open) return null;

  const validateField = (name, value) => {
    const requiredFields = ["title", "company", "location"];
    if (requiredFields.includes(name) && !value.trim()) {
      return `${name.charAt(0).toUpperCase() + name.slice(1)} is required`;
    }
    return "";
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: "" });
    }
  };

  const onTagInputChange = (e) => {
    setTagInput(e.target.value);
  };

  const onTagInputKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    } else if (e.key === "Backspace" && tagInput === "" && tagList.length > 0) {
      // Remove last tag if backspace on empty input
      removeTag(tagList.length - 1);
    }
  };

  const addTag = () => {
    const newTag = tagInput.trim();
    if (newTag && !tagList.includes(newTag)) {
      setTagList([...tagList, newTag]);
      setTagInput("");
    }
  };

  const removeTag = (indexToRemove) => {
    setTagList(tagList.filter((_, index) => index !== indexToRemove));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Validate all required fields
    const newErrors = {};
    newErrors.title = validateField("title", form.title);
    newErrors.company = validateField("company", form.company);
    newErrors.location = validateField("location", form.location);
    
    // Remove empty errors
    Object.keys(newErrors).forEach(key => {
      if (!newErrors[key]) delete newErrors[key];
    });
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    try {
      if (initial && initial.id) {
        await updateJob(initial.id, form);
      } else {
        await createJob(form);
      }
      onSaved && onSaved();
      onClose && onClose();
    } catch (err) {
      setError(err?.response?.data?.error || "Failed to save job.");
    }
  };

  const getFieldClasses = (fieldName) => {
    const baseClasses = "w-full border rounded-xl p-3";
    return errors[fieldName] 
      ? `${baseClasses} border-red-500 focus:border-red-500 focus:ring-red-200`
      : `${baseClasses} focus:border-blue-500 focus:ring-blue-200`;
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl p-6">
        <h2 className="text-xl font-semibold mb-4">{initial ? "Edit Job" : "Add Job"}</h2>
        
        {error && <div className="mb-3 text-red-600 text-sm bg-red-50 p-3 rounded-xl">{error}</div>}
        
        <form onSubmit={onSubmit} className="space-y-4">
          {/* Title Field */}
          <div>
            <input 
              className={getFieldClasses("title")}
              name="title" 
              placeholder="Job title *" 
              value={form.title} 
              onChange={onChange}
            />
            {errors.title && <div className="text-red-600 text-sm mt-1">{errors.title}</div>}
          </div>

          {/* Company Field */}
          <div>
            <input 
              className={getFieldClasses("company")}
              name="company" 
              placeholder="Company *" 
              value={form.company} 
              onChange={onChange}
            />
            {errors.company && <div className="text-red-600 text-sm mt-1">{errors.company}</div>}
          </div>

          {/* Location Field */}
          <div>
            <input 
              className={getFieldClasses("location")}
              name="location" 
              placeholder="Location *" 
              value={form.location} 
              onChange={onChange}
            />
            {errors.location && <div className="text-red-600 text-sm mt-1">{errors.location}</div>}
          </div>

          {/* Job Type Field */}
          <div>
            <select 
              className="w-full border rounded-xl p-3 focus:border-blue-500 focus:ring-blue-200" 
              name="job_type" 
              value={form.job_type} 
              onChange={onChange}
            >
              <option>Full-time</option>
              <option>Part-time</option>
              <option>Contract</option>
              <option>Internship</option>
            </select>
          </div>

          {/* Tags Field with Multi-Tag Support */}
          <div>
            <div className="border rounded-xl p-3 min-h-[48px] flex flex-wrap gap-2 items-center">
              {/* Display existing tags */}
              {tagList.map((tag, index) => (
                <span 
                  key={index}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(index)}
                    className="hover:bg-blue-200 rounded-full w-4 h-4 flex items-center justify-center text-xs"
                  >
                    ×
                  </button>
                </span>
              ))}
              
              {/* Tag input */}
              <input
                type="text"
                value={tagInput}
                onChange={onTagInputChange}
                onKeyDown={onTagInputKeyDown}
                onBlur={addTag}
                placeholder={tagList.length === 0 ? "Tags separated by comma (optional)" : "Add tag..."}
                className="flex-1 outline-none min-w-[120px] text-sm"
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Press Enter or comma to add tags. Click × to remove tags.
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-2 justify-end pt-2">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 rounded-xl border hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-4 py-2 rounded-xl bg-greenBrand text-white hover:bg-opacity-90 transition-colors"
            >
              {initial ? "Save Changes" : "Add Job"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}