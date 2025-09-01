from flask import Blueprint, request, jsonify
from sqlalchemy import select, desc, asc, delete
from db import SessionLocal
from models.job import Job

job_bp = Blueprint("jobs", __name__)

REQUIRED_FIELDS = ["title", "company", "location"]

def validate_payload(data):
    missing = [f for f in REQUIRED_FIELDS if not data.get(f)]
    if missing:
        return f"Missing required fields: {', '.join(missing)}"
    return None

# ------------------ LIST ------------------
@job_bp.get("/jobs")
def list_jobs():
    params = request.args
    session = SessionLocal()
    try:
        stmt = select(Job)

        # Filtering
        if "job_type" in params:
            stmt = stmt.where(Job.job_type.ilike(f"%{params['job_type']}%"))
        if "location" in params:
            stmt = stmt.where(Job.location.ilike(f"%{params['location']}%"))
        if "q" in params:
            q = f"%{params['q']}%"
            stmt = stmt.where((Job.title.ilike(q)) | (Job.company.ilike(q)))
        if "tag" in params:
            tag = params["tag"].lower()
            stmt = stmt.where(Job.tags.ilike(f"%{tag}%"))

        # Sorting
        sort = params.get("sort", "posting_date_desc")
        if sort == "posting_date_asc":
            stmt = stmt.order_by(asc(Job.posting_date))
        else:
            stmt = stmt.order_by(desc(Job.posting_date))

        jobs = session.execute(stmt).scalars().all()
        return jsonify([j.to_dict() for j in jobs]), 200
    finally:
        session.close()

# ------------------ CREATE ------------------
@job_bp.post("/jobs")
def create_job():
    data = request.get_json() or {}
    error = validate_payload(data)
    if error:
        return jsonify({"error": error}), 400

    session = SessionLocal()
    try:
        job = Job(
            title=data["title"].strip(),
            company=data["company"].strip(),
            location=data["location"].strip(),
            posting_date=data.get("posting_date"),
            job_type=data.get("job_type", "Full-time").strip(),
            tags=",".join([t.strip() for t in data.get("tags", "").split(",") if t.strip()]) if isinstance(data.get("tags"), str) else ",".join(data.get("tags", []))
        )
        session.add(job)
        session.commit()
        session.refresh(job)
        return jsonify(job.to_dict()), 201
    finally:
        session.close()

# ------------------ GET ONE ------------------
@job_bp.get("/jobs/<int:job_id>")
def get_job(job_id):
    session = SessionLocal()
    try:
        job = session.get(Job, job_id)
        if not job:
            return jsonify({"error": "Job not found"}), 404
        return jsonify(job.to_dict()), 200
    finally:
        session.close()

# ------------------ UPDATE ------------------
@job_bp.put("/jobs/<int:job_id>")
@job_bp.patch("/jobs/<int:job_id>")
def update_job(job_id):
    session = SessionLocal()
    try:
        job = session.get(Job, job_id)
        if not job:
            return jsonify({"error": "Job not found"}), 404
        data = request.get_json() or {}
        for field in ["title","company","location","posting_date","job_type","tags"]:
            if field in data and data[field] is not None:
                setattr(job, field, data[field])
        session.commit()
        session.refresh(job)
        return jsonify(job.to_dict()), 200
    finally:
        session.close()

# ------------------ DELETE ONE ------------------
@job_bp.delete("/jobs/<int:job_id>")
def delete_job(job_id):
    session = SessionLocal()
    try:
        job = session.get(Job, job_id)
        if not job:
            return jsonify({"error": "Job not found"}), 404
        session.delete(job)
        session.commit()
        return jsonify({"message": "Job Deleted"}), 200
    finally:
        session.close()

# ------------------ DELETE ALL ------------------
@job_bp.delete("/jobs")
def delete_all_jobs():
    """Delete all jobs from the database"""
    session = SessionLocal()
    try:
        # Count jobs before deletion for response
        job_count = session.execute(select(Job)).scalars().all()
        count = len(job_count)
        
        if count == 0:
            return jsonify({"message": "No jobs to delete", "deleted_count": 0}), 200
        
        # Delete all jobs
        session.execute(delete(Job))
        session.commit()
        
        return jsonify({
            "message": f"Successfully deleted all jobs",
            "deleted_count": count
        }), 200
        
    except Exception as e:
        session.rollback()
        return jsonify({"error": f"Failed to delete jobs: {str(e)}"}), 500
    finally:
        session.close()