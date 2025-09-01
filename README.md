# Job Listing Web App

Full-stack job board with Flask + PostgreSQL backend, React + Tailwind frontend, and Selenium scraper.


## 🎥 Video Presentation  
👉 [Watch Here](https://drive.google.com/file/d/1uJhzfEMtQ6jRb8qXYKtPelOczt0ysmBd/view?usp=sharing)


## Folder Structure
```
project-root/
├─ backend/
│  ├─ app.py
│  ├─ config.py
│  ├─ db.py
│  ├─ models/
│  │  └─ job.py
│  ├─ routes/
│  │  └─ job_routes.py
│  └─ requirements.txt
├─ Scraper/
│  └─ scrape.py
└─ frontend/
   ├─ public/index.html
   ├─ src/
   │  ├─ Components/Pages/{AddEditJob,DeleteJob,FilterSortJob}.js
   │  ├─ App.js, App.css, index.css, index.js, api.js
   ├─ package.json
   ├─ tailwind.config.js
   └─ postcss.config.js
```

## Database Setup (PostgreSQL)

1. Start PostgreSQL:
   ```bash
   brew services start postgresql@14
   ```

2. Enter psql:
   ```bash
   psql -U postgres
   ```

3. Create DB + user:
   ```sql
   CREATE USER jobuser WITH PASSWORD 'yourpassword';
   CREATE DATABASE joblisting OWNER jobuser;
   GRANT ALL PRIVILEGES ON DATABASE joblisting TO jobuser;
   ```

4. Verify:
   ```bash
   \l   -- list databases
   \du  -- list users
   ```

---

## ⚙️ Backend Setup (Flask)

1. Go to backend folder:
   ```bash
   cd backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

2. Run backend:
   ```bash
   python app.py
   ```

3. Test health:
   ```
   http://127.0.0.1:5000/api/health
   ```

---

##  Frontend Setup (React + Tailwind)

1. Go to frontend:
   ```bash
   cd frontend
   npm install
   ```

2. Start dev server:
   ```bash
   npm start
   ```

3. Frontend runs on:
   ```
   http://localhost:3000
   ```

---

##  Scraper Setup

1. Install requirements:
   ```bash
   cd scraper
   pip install selenium webdriver-manager beautifulsoup4 requests
   ```

2. Run scraper:
   ```bash
   python scrape.py
   ```

3. Scraped jobs will be inserted into the `joblisting` database.

---

##  API Endpoints

- `GET /api/health` → Check API status  
- `GET /api/jobs` → List jobs (supports filters, sorting, search)  
- `POST /api/jobs` → Create a job  
- `GET /api/jobs/<id>` → Get single job  
- `PUT /api/jobs/<id>` → Update job  
- `DELETE /api/jobs/<id>` → Delete job  
