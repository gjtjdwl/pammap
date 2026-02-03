import os
import base64
import requests
from groq import Groq
import json
from datetime import datetime
from typing import List, Dict, Any
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Check if API Key is present
if not os.environ.get("GROQ_API_KEY"):
    print("Warning: GROQ_API_KEY not found in environment variables.")

MODEL_ID = "meta-llama/llama-4-scout-17b-16e-instruct"

def process_upload_to_base64(file_content: bytes) -> str:
    """
    Converts uploaded file content to a base64 string.
    """
    try:
        return base64.b64encode(file_content).decode('utf-8')
    except Exception as e:
        print(f"Error processing image: {e}")
        raise

def extract_schedule_from_groq(base64_image: str) -> List[Dict[str, Any]]:
    """
    Sends the base64 image to Groq API and extracts schedule data.
    """
    client = Groq()
    
    prompt_text = """
    You are a data extraction assistant. 
    Analyze the provided festival timetable image and extract the event schedule.
    
    The user wants specific columns to map to a Java Entity:
    
    Target Format: A JSON list of objects with the following keys:
    - category: (string) The type of performance (e.g., "Band", "Dance").
    - performer: (string) The specific artist name.
    - title: (string) If category/performer logic doesn't apply, put the full event name here.
    - date: (string) 'YYYY-MM-DD'. Assume year is 2026 and month is 2.
    - start_time: (string) 'HH:MM' or 'HH:MM:SS'.
    - end_time: (string or null) 'HH:MM' or 'HH:MM:SS'.
    - location: (string) Stage name.
    - description: (string) Event context or subtitle.
    - all_day: (boolean) true if the event lasts all day, otherwise false.
    
    IMPORTANT:
    - If you see "Category Name", split them. 
      Example: "무용단 세르비아" -> category: "무용단", performer: "세르비아".
    - Return ONLY the raw JSON string.
    """

    try:
        completion = client.chat.completions.create(
            model=MODEL_ID,
            messages=[
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": prompt_text
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{base64_image}"
                            }
                        }
                    ]
                }
            ],
            temperature=0.1,
            max_completion_tokens=4096,
            stream=False,
            response_format={"type": "json_object"},
            stop=None,
        )

        content = completion.choices[0].message.content
        data = json.loads(content)
        
        # Handle potential wrapper
        if isinstance(data, dict):
             for key, value in data.items():
                if isinstance(value, list):
                    return value
        
        if isinstance(data, list):
            return data
            
        return []

    except Exception as e:
        print(f"Error calling Groq API: {e}")
        return []

def map_to_program_entity(raw_events: List[Dict[str, Any]], festival_id: int) -> List[Dict[str, Any]]:
    """
    Maps the raw extracted events to the structure expected by the Java `Program` entity.
    """
    mapped_events = []
    
    for event in raw_events:
        # Construct Name: "Category-Performer" logic or Title
        category = event.get('category', '').strip()
        performer = event.get('performer', '').strip()
        title = event.get('title', '').strip()
        
        final_name = title
        if category and performer:
            final_name = f"{category}-{performer}"
        elif category and not performer:
            final_name = category
        elif performer and not category:
            final_name = performer
            
        # Time Formatting
        start_time_str = event.get('start_time')
        end_time_str = event.get('end_time')
        
        # Ensure HH:MM:SS format
        if start_time_str and len(start_time_str) == 5:
            start_time_str += ":00"
        if end_time_str and len(end_time_str) == 5:
            end_time_str += ":00"
            
        # Map fields
        program_data = {
            "festivalId": festival_id, # Can be handled by backend, but useful to pass back
            "name": final_name,
            "description": event.get('description', ''),
            "allDay": event.get('all_day', False),
            "date": event.get('date'),
            "startTime": start_time_str,
            "endTime": end_time_str,
            "location": event.get('location', '')
        }
        mapped_events.append(program_data)
        
    return mapped_events
