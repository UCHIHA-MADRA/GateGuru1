#!/usr/bin/env python3
"""
GateOverflow Question Extractor
Respects robots.txt with 30-second delays between requests
"""

import requests
from bs4 import BeautifulSoup
import pandas as pd
import time
import xml.etree.ElementTree as ET
import json
from urllib.parse import urljoin, urlparse
import logging
from typing import List, Dict, Optional

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

class GateOverflowScraper:
    def __init__(self):
        self.base_url = "https://gateoverflow.in"
        self.session = requests.Session()
        self.session.headers.update({
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        })
        self.crawl_delay = 30  # As per robots.txt
        self.questions = []
        
    def respect_crawl_delay(self):
        """Respect the 30-second crawl delay"""
        logger.info(f"Waiting {self.crawl_delay} seconds...")
        time.sleep(self.crawl_delay)
    
    def get_sitemap_urls(self) -> List[str]:
        """Extract all URLs from sitemaps"""
        sitemaps = [
            f"{self.base_url}/sitemap.xml",
            f"{self.base_url}/blog/sitemap.xml", 
            f"{self.base_url}/exam/sitemap.xml"
        ]
        
        all_urls = []
        
        for sitemap_url in sitemaps:
            try:
                logger.info(f"Fetching sitemap: {sitemap_url}")
                response = self.session.get(sitemap_url)
                response.raise_for_status()
                
                root = ET.fromstring(response.content)
                
                # Handle sitemap index (if it contains other sitemaps)
                for sitemap in root.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}sitemap'):
                    loc = sitemap.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                    if loc is not None:
                        # This is a sitemap index, fetch individual sitemaps
                        self.respect_crawl_delay()
                        sub_response = self.session.get(loc.text)
                        sub_root = ET.fromstring(sub_response.content)
                        for url in sub_root.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
                            loc_elem = url.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                            if loc_elem is not None:
                                all_urls.append(loc_elem.text)
                
                # Handle direct URLs in sitemap
                for url in root.findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}url'):
                    loc = url.find('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')
                    if loc is not None:
                        all_urls.append(loc.text)
                        
                self.respect_crawl_delay()
                
            except Exception as e:
                logger.error(f"Error fetching sitemap {sitemap_url}: {e}")
        
        # Filter for question URLs (exclude blog, user profiles, etc.)
        question_urls = [url for url in all_urls if self.is_question_url(url)]
        logger.info(f"Found {len(question_urls)} question URLs from sitemaps")
        
        return question_urls
    
    def is_question_url(self, url: str) -> bool:
        """Check if URL is likely a question page"""
        parsed = urlparse(url)
        path = parsed.path
        
        # Skip disallowed paths from robots.txt
        disallowed = ['/login', '/forgot', '/search', '/tag-search', '/register', 
                     '/revisions/', '/user/', '/user-exams/', '/blog/']
        
        if any(path.startswith(dis) for dis in disallowed):
            return False
            
        # Question URLs typically have numeric IDs
        return bool(path.split('/')) and any(part.isdigit() for part in path.split('/'))
    
    def extract_question_data(self, url: str) -> Optional[Dict]:
        """Extract question data from a single question page"""
        try:
            logger.info(f"Extracting question from: {url}")
            response = self.session.get(url)
            response.raise_for_status()
            
            soup = BeautifulSoup(response.content, 'html.parser')
            
            question_data = {
                'url': url,
                'question_id': self.extract_question_id(url),
                'title': self.extract_title(soup),
                'question_text': self.extract_question_text(soup),
                'options': self.extract_options(soup),
                'tags': self.extract_tags(soup),
                'category': self.extract_category(soup),
                'year': self.extract_year(soup),
                'exam': self.extract_exam(soup),
                'difficulty': self.extract_difficulty(soup),
                'answer': self.extract_answer(soup),
                'explanation': self.extract_explanation(soup),
                'vote_count': self.extract_votes(soup)
            }
            
            return question_data
            
        except Exception as e:
            logger.error(f"Error extracting question from {url}: {e}")
            return None
    
    def extract_question_id(self, url: str) -> str:
        """Extract question ID from URL"""
        return url.split('/')[-2] if url.split('/')[-1] == '' else url.split('/')[-1]
    
    def extract_title(self, soup: BeautifulSoup) -> str:
        """Extract question title"""
        title_elem = soup.find('h1') or soup.find('title')
        return title_elem.get_text(strip=True) if title_elem else ""
    
    def extract_question_text(self, soup: BeautifulSoup) -> str:
        """Extract the main question text"""
        # Look for question content in common containers
        question_selectors = [
            '.qa-q-view-content',
            '.question-content', 
            '.post-text',
            '[class*="question"]'
        ]
        
        for selector in question_selectors:
            elem = soup.select_one(selector)
            if elem:
                return elem.get_text(strip=True)
        
        # Fallback: look for first large text block
        return ""
    
    def extract_options(self, soup: BeautifulSoup) -> List[str]:
        """Extract multiple choice options if present"""
        options = []
        
        # Common patterns for options
        option_patterns = [
            'ol li', 'ul li', '.option', '[class*="choice"]'
        ]
        
        for pattern in option_patterns:
            elements = soup.select(pattern)
            if elements and len(elements) <= 6:  # Reasonable number of options
                options = [elem.get_text(strip=True) for elem in elements]
                break
                
        return options
    
    def extract_tags(self, soup: BeautifulSoup) -> List[str]:
        """Extract question tags/categories"""
        tags = []
        
        # Look for tag elements
        tag_selectors = ['.tag', '.tags a', '.qa-tag-list a', '[class*="tag"]']
        
        for selector in tag_selectors:
            elements = soup.select(selector)
            if elements:
                tags = [elem.get_text(strip=True) for elem in elements]
                break
                
        return tags
    
    def extract_category(self, soup: BeautifulSoup) -> str:
        """Extract main category"""
        breadcrumb = soup.select('.breadcrumb a, .category a')
        return breadcrumb[-1].get_text(strip=True) if breadcrumb else ""
    
    def extract_year(self, soup: BeautifulSoup) -> str:
        """Extract year from question (GATE year, etc.)"""
        year_patterns = [r'GATE[- ]?(\d{4})', r'(\d{4})', r'Year[- ]?(\d{4})']
        text = soup.get_text()
        
        import re
        for pattern in year_patterns:
            match = re.search(pattern, text)
            if match:
                return match.group(1)
        return ""
    
    def extract_exam(self, soup: BeautifulSoup) -> str:
        """Extract exam type (GATE, UGCNET, etc.)"""
        text = soup.get_text().upper()
        exams = ['GATE', 'UGCNET', 'ISRO', 'BARC', 'TIFR', 'CMI']
        
        for exam in exams:
            if exam in text:
                return exam
        return ""
    
    def extract_difficulty(self, soup: BeautifulSoup) -> str:
        """Extract difficulty level if available"""
        diff_elem = soup.select_one('[class*="difficulty"], [class*="level"]')
        return diff_elem.get_text(strip=True) if diff_elem else ""
    
    def extract_answer(self, soup: BeautifulSoup) -> str:
        """Extract the correct answer"""
        answer_selectors = [
            '.answer', '.correct-answer', '[class*="answer"]', 
            '.qa-a-item-content'
        ]
        
        for selector in answer_selectors:
            elem = soup.select_one(selector)
            if elem:
                return elem.get_text(strip=True)
        return ""
    
    def extract_explanation(self, soup: BeautifulSoup) -> str:
        """Extract answer explanation"""
        explanation_selectors = [
            '.explanation', '.solution', '[class*="explanation"]'
        ]
        
        for selector in explanation_selectors:
            elem = soup.select_one(selector)
            if elem:
                return elem.get_text(strip=True)
        return ""
    
    def extract_votes(self, soup: BeautifulSoup) -> int:
        """Extract vote/rating count"""
        vote_elem = soup.select_one('[class*="vote"], [class*="rating"]')
        if vote_elem:
            text = vote_elem.get_text(strip=True)
            import re
            match = re.search(r'(\d+)', text)
            return int(match.group(1)) if match else 0
        return 0
    
    def scrape_all_questions(self, limit: Optional[int] = None):
        """Main method to scrape all questions"""
        logger.info("Starting GateOverflow question extraction...")
        
        # Get all question URLs from sitemaps
        question_urls = self.get_sitemap_urls()
        
        if limit:
            question_urls = question_urls[:limit]
            logger.info(f"Limited to first {limit} questions")
        
        # Extract data from each question
        for i, url in enumerate(question_urls, 1):
            logger.info(f"Processing question {i}/{len(question_urls)}")
            
            question_data = self.extract_question_data(url)
            if question_data:
                self.questions.append(question_data)
            
            # Respect crawl delay
            if i < len(question_urls):  # Don't wait after the last request
                self.respect_crawl_delay()
        
        logger.info(f"Extraction complete! Found {len(self.questions)} questions")
    
    def save_to_csv(self, filename: str = "gateoverflow_questions.csv"):
        """Save questions to CSV file"""
        if not self.questions:
            logger.warning("No questions to save")
            return
            
        df = pd.DataFrame(self.questions)
        
        # Convert list columns to strings
        list_columns = ['options', 'tags']
        for col in list_columns:
            if col in df.columns:
                df[col] = df[col].apply(lambda x: '; '.join(x) if isinstance(x, list) else x)
        
        df.to_csv(filename, index=False)
        logger.info(f"Questions saved to {filename}")
    
    def save_to_json(self, filename: str = "gateoverflow_questions.json"):
        """Save questions to JSON file"""
        with open(filename, 'w', encoding='utf-8') as f:
            json.dump(self.questions, f, indent=2, ensure_ascii=False)
        logger.info(f"Questions saved to {filename}")


# Usage example
if __name__ == "__main__":
    scraper = GateOverflowScraper()
    
    # Test with a small number first
    scraper.scrape_all_questions(limit=10000)  # Remove limit for full extraction
    
    # Save results
    scraper.save_to_csv("gateoverflow_questions.csv")
    scraper.save_to_json("gateoverflow_questions.json")
    
    print(f"Extracted {len(scraper.questions)} questions successfully!")
    print(f"Questions saved to gateoverflow_questions.csv and gateoverflow_questions.json")
