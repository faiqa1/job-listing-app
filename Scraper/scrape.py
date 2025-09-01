import time
from datetime import datetime
from pathlib import Path
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
import sys

sys.path.append(str(Path(__file__).resolve().parents[1] / "backend"))
from db import SessionLocal, init_db  # type: ignore
from models.job import Job  # type: ignore

URL = "https://www.actuarylist.com/"

# CSS selectors found by inspection
JOB_CARD_SELECTOR = "Job_job-card__YgDAV"
TITLE_SELECTOR = "Job_job-card__position__ic1rc"  
COMPANY_SELECTOR = "Job_job-card__company__7T9qY"
LOCATION_SELECTOR = "Job_job-card__locations__x1exr"
TAGS_SELECTOR = "Job_job-card__tags__zfriA"

def safe_get_text(card, class_name):
    """Safely get text from an element by class name"""
    try:
        return card.find_element(By.CLASS_NAME, class_name).text.strip()
    except:
        return None

def safe_get_attribute(card, class_name, attribute):
    """Safely get attribute from an element"""
    try:
        return card.find_element(By.CLASS_NAME, class_name).get_attribute(attribute)
    except:
        return None

def safe_get_tags(card, tags_class_name):
    """Safely extract all tags from a job card"""
    try:
        # First try to find the tags container
        tags_container = card.find_element(By.CLASS_NAME, tags_class_name)
        
        # Try different approaches to get tags
        # Approach 1: Look for individual tag elements within container
        tag_elements = tags_container.find_elements(By.TAG_NAME, "span")
        if not tag_elements:
            # Approach 2: Look for other common tag elements
            tag_elements = tags_container.find_elements(By.TAG_NAME, "div")
        if not tag_elements:
            # Approach 3: Look for links if tags are clickable
            tag_elements = tags_container.find_elements(By.TAG_NAME, "a")
        
        # Extract text from tag elements
        if tag_elements:
            tags = []
            for tag_elem in tag_elements:
                tag_text = tag_elem.text.strip()
                if tag_text:
                    tags.append(tag_text)
            return tags
        else:
            # Approach 4: Get all text from container and split
            container_text = tags_container.text.strip()
            if container_text:
                # Try splitting by common separators
                if ',' in container_text:
                    return [tag.strip() for tag in container_text.split(',') if tag.strip()]
                elif '|' in container_text:
                    return [tag.strip() for tag in container_text.split('|') if tag.strip()]
                elif '·' in container_text:
                    return [tag.strip() for tag in container_text.split('·') if tag.strip()]
                else:
                    # Single tag or space-separated
                    return [container_text]
            
    except Exception as e:
        # Return empty list if no tags found
        return []
    
    return []

def upsert_job(session, title, company, location, posting_date, job_type, tags):
    """Insert or update job in database"""
    from sqlalchemy import select
    exists = session.execute(
        select(Job).where(Job.title==title, Job.company==company, Job.location==location)
    ).scalar_one_or_none()
    
    if exists:
        # Update existing job
        exists.posting_date = posting_date or exists.posting_date
        exists.job_type = job_type or exists.job_type
        exists.tags = tags or exists.tags
        return exists
    
    # Create new job
    j = Job(
        title=title, 
        company=company, 
        location=location,
        posting_date=posting_date or datetime.utcnow(),
        job_type=job_type or "Full-time",
        tags=",".join(tags) if isinstance(tags, list) else (tags or ""),
    )
    session.add(j)
    return j

def scroll_to_load_more(driver, max_scrolls=5):
    """Scroll to load more job cards"""
    print("Scrolling to load more jobs...")
    
    last_height = driver.execute_script("return document.body.scrollHeight")
    scrolls = 0
    
    while scrolls < max_scrolls:
        # Scroll down to bottom
        driver.execute_script("window.scrollTo(0, document.body.scrollHeight);")
        
        # Wait for new content to load
        time.sleep(3)
        
        # Check if more content loaded
        new_height = driver.execute_script("return document.body.scrollHeight")
        
        if new_height == last_height:
            print(f"No more content loaded after scroll {scrolls + 1}")
            break
            
        last_height = new_height
        scrolls += 1
        
        # Check how many job cards we have now
        current_job_count = len(driver.find_elements(By.CLASS_NAME, JOB_CARD_SELECTOR))
        print(f"After scroll {scrolls}: {current_job_count} job cards")
    
    return scrolls

def scrape(max_items=60, headless=True):
    """Main scraping function using correct CSS selectors"""
    
    # Setup Chrome options
    chrome_options = Options()
    if headless:
        chrome_options.add_argument("--headless=new")
    chrome_options.add_argument("--no-sandbox")
    chrome_options.add_argument("--disable-dev-shm-usage")
    
    print("Launching browser...")
    driver = webdriver.Chrome(options=chrome_options)
    
    try:
        # Load the page
        print(f"Loading {URL}")
        driver.get(URL)
        
        # Wait for page to load
        wait = WebDriverWait(driver, 20)
        wait.until(EC.presence_of_element_located((By.TAG_NAME, "body")))
        
        # Wait a bit more for dynamic content
        time.sleep(5)
        
        # Scroll to load more jobs
        scroll_to_load_more(driver)
        
        # Find all job cards using the correct selector
        job_cards = driver.find_elements(By.CLASS_NAME, JOB_CARD_SELECTOR)
        print(f"Found {len(job_cards)} job cards.\n")
        
        if not job_cards:
            print("No job cards found! Check if selectors are still valid.")
            return
        
        # Extract job data
        jobs_data = []
        
        for i, card in enumerate(job_cards):
            if len(jobs_data) >= max_items:
                break
                
            try:
                # Extract job information using correct selectors
                title = safe_get_text(card, TITLE_SELECTOR)
                company = safe_get_text(card, COMPANY_SELECTOR) 
                location = safe_get_text(card, LOCATION_SELECTOR)
                tags = safe_get_tags(card, TAGS_SELECTOR)  # Extract tags
                
                # Default job type
                job_type = "Full-time"
                
                # Add "Scraped" tag to distinguish scraped jobs
                if tags:
                    tags.append("Scraped")
                else:
                    tags = ["Scraped"]
                
                # Only process if we have the essential data
                if title and company and location:
                    job_data = {
                        'title': title,
                        'company': company,
                        'location': location,
                        'job_type': job_type,
                        'tags': tags,
                        'posting_date': datetime.utcnow()
                    }
                    
                    jobs_data.append(job_data)
                    tags_display = ", ".join(tags) if tags else "None"
                    print(f"✓ Extracted: {title} at {company}, {location} | Tags: {tags_display}")
                    
                else:
                    print(f"× Skipped job {i+1}: missing title, company, or location")
                    print(f"  Title: {title}")
                    print(f"  Company: {company}")
                    print(f"  Location: {location}")
                    if tags:
                        print(f"  Tags: {', '.join(tags)}")
                    
                    
            except Exception as e:
                print(f"× Error processing job card {i+1}: {e}")
                continue
        
        print(f"\nSuccessfully extracted {len(jobs_data)} jobs")
        
        # Save to database
        if jobs_data:
            print("Saving to database...")
            init_db()
            session = SessionLocal()
            
            try:
                saved_count = 0
                for job_data in jobs_data:
                    job = upsert_job(
                        session,
                        job_data['title'],
                        job_data['company'],
                        job_data['location'],
                        job_data['posting_date'],
                        job_data['job_type'],
                        job_data['tags']
                    )
                    saved_count += 1
                
                session.commit()
                print(f"✓ Inserted/updated {saved_count} jobs in database.")
                
            except Exception as e:
                print(f"× Database error: {e}")
                session.rollback()
            finally:
                session.close()
        else:
            print("No jobs to save")
            
    except Exception as e:
        print(f"Scraping failed with error: {e}")
        import traceback
        traceback.print_exc()
        
    finally:
        driver.quit()
        print("Browser closed. Scraping complete.")

if __name__ == "__main__":
    # Run the scraper
    scrape(max_items=100, headless=False)  # Set headless=True for production