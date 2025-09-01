from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from db import Base

class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    company = Column(String(255), nullable=False)
    location = Column(String(255), nullable=False)
    posting_date = Column(DateTime, nullable=False, default=func.now())
    job_type = Column(String(100), nullable=False, default="Full-time")
    tags = Column(String(512), nullable=True)  # comma-separated

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "company": self.company,
            "location": self.location,
            "posting_date": self.posting_date.isoformat() if isinstance(self.posting_date, datetime) else str(self.posting_date),
            "job_type": self.job_type,
            "tags": self.tags or "",
        }
