from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from paddleocr import PaddleOCR
import numpy as np
import cv2
from PIL import Image
import io

# FastAPI setup
app = FastAPI(title="PaddleOCR Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize PaddleOCR
# use_textline_orientation=True helps with rotated text
# lang='korean' for Korean support
# enable_mkldnn=False to avoid onednn errors on some versions
ocr = PaddleOCR(use_textline_orientation=True, lang='korean', enable_mkldnn=False)

@app.get("/")
async def health_check():
    return {"status": "ok", "service": "PaddleOCR"}

@app.post("/ocr")
async def extract_text(file: UploadFile = File(...)):
    """
    Extract text from an uploaded image using PaddleOCR.
    """
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        # Read image
        contents = await file.read()
        image = Image.open(io.BytesIO(contents)).convert("RGB")
        
        # Convert to numpy array for PaddleOCR (OpenCV format)
        img_np = np.array(image)
        # RGB to BGR for OpenCV/Paddle
        img_np = cv2.cvtColor(img_np, cv2.COLOR_RGB2BGR)

        # Run OCR
        result = ocr.ocr(img_np)
        
        # Debug info container
        debug_info = {
            "type": str(type(result)),
            "length": len(result) if isinstance(result, list) else "N/A",
        }

        # Parse results
        extracted_data = []
        full_text = []

        if result:
            # Check for new format (List[Dict])
            if isinstance(result, list) and len(result) > 0 and isinstance(result[0], dict):
                data = result[0]
                debug_info["keys"] = list(data.keys()) # Vital for debugging
                
                # Try multiple possible key names. debug output confirms 'rec_texts' (plural)
                texts = data.get('rec_texts', data.get('rec_text', []))
                scores = data.get('rec_scores', data.get('rec_score', []))
                boxes = data.get('rec_boxes', data.get('dt_polys', []))
                
                for i, text in enumerate(texts):
                    score = scores[i] if i < len(scores) else 0.0
                    box = boxes[i] if i < len(boxes) else []
                    
                    # Convert numpy types
                    if hasattr(box, 'tolist'):
                        box = box.tolist()
                    if hasattr(score, 'item'):
                        score = score.item()
                        
                    extracted_data.append({
                        "text": text,
                        "confidence": score,
                        "box": box
                    })
                    full_text.append(text)
            
            # Fallback for old format (List[List])
            elif isinstance(result, list) and len(result) > 0 and isinstance(result[0], list):
                debug_info["format"] = "old_list_of_lists"
                for line in result[0]:
                    if not line: continue
                    box = line[0]
                    # Try to unpack text/confidence safely
                    if isinstance(line[1], (list, tuple)) and len(line[1]) >= 2:
                        text = line[1][0]
                        confidence = line[1][1]
                    else:
                        text = str(line[1])
                        confidence = 0.0
                    
                    extracted_data.append({
                        "text": text,
                        "confidence": confidence,
                        "box": box
                    })
                    full_text.append(text)
            else:
                debug_info["raw_structure_sample"] = str(result)[:300]


        return {
            "full_text": "\n".join(full_text),
            "lines": extracted_data,
            "parsed_menu": parse_menu_price(extracted_data)
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        print(f"Error processing image: {e}")
        raise HTTPException(status_code=500, detail=str(e))

def parse_menu_price(lines):
    """
    Heuristic to pair menu items with prices based on spatial information (bounding box).
    Returns a list of {"name": str, "price": int}
    """
    import re
    
    menus = []
    
    # helper: clean price
    def clean_price(text):
        # Remove non-digit characters except maybe dots (though Korean won usually no cents)
        val = re.sub(r'[^\d]', '', text)
        if not val:
            return None
        return int(val)

    # helper: check if text looks like a price
    def is_price(text):
        # Matches numbers, commas, and optionally '원' or 'won'
        # e.g., "10,000", "5000원", "3.0" (thousands)
        cleaned = re.sub(r'[^\d]', '', text)
        if not cleaned: return False
        # Heuristic: prices are usually just digits or digits with delimiters
        # If it has too many hangeul chars, it's likely not a price unless ends with 원
        if re.search(r'[가-힣]{2,}', text) and not text.endswith('원'):
            return False
        return True

    # helper: get bbox bounds
    def get_bounds(box):
        # Case 1: [xmin, ymin, xmax, ymax] (Flat list of 4 numbers)
        if len(box) == 4 and isinstance(box[0], (int, float)):
            return box[0], box[1], box[2], box[3]
        # Case 2: [[x1,y1], [x2,y2], ...] (List of points)
        else:
            xs = [p[0] for p in box]
            ys = [p[1] for p in box]
            return min(xs), min(ys), max(xs), max(ys)

    # 1. Identify all potential Price blocks
    prices = []
    others = []
    
    for line in lines:
        text = line['text']
        
        # simple check
        if is_price(text):
            prices.append(line)
        else:
            others.append(line)

    # 2. For each price, look for the closest text on the SAME LINE (to the left)
    used_indices = set()
    
    for p_line in prices:
        p_text = p_line['text']
        p_val = clean_price(p_text)
        if p_val is None: continue
        
        # Price box bounds
        p_box = p_line['box']
        p_min_x, p_min_y, p_max_x, p_max_y = get_bounds(p_box)
        p_center_y = (p_min_y + p_max_y) / 2
        
        # Find candidates
        candidates = []
        for i, o_line in enumerate(others):
            if i in used_indices: continue
            
            o_box = o_line['box']
            o_min_x, o_min_y, o_max_x, o_max_y = get_bounds(o_box)
            o_center_y = (o_min_y + o_max_y) / 2
            
            # Condition 1: Y-overlap (centers are close)
            # Threshold: half of the price height
            height = p_max_y - p_min_y
            if abs(p_center_y - o_center_y) < (height * 0.8): # Relaxed threshold
                # Condition 2: Is to the left?
                # Check closeness: candidate right edge should be somewhat close to price left edge
                # But sometimes there is a gap. Just ensure it is to the left.
                if o_max_x < p_min_x + (height * 2): # Allow slight overlap or close proximity
                    candidates.append((i, o_line, o_max_x)) # Store index, line, sort key except logic is slightly changed to rely on generic bounds

        if candidates:
            # Sort by x-position (closest to price, meaning rightmost candidate)
            # Or if text is split "Kimchi" "Stew", we might want all of them.
            # But usually PaddleOCR groups lines well. Let's pick the closest one for now.
            candidates.sort(key=lambda x: x[2], reverse=True) # Rightmost first
            
            best_idx, best_line, _ = candidates[0]
            
            # Optional: concatenate multiple chunks if they are close to each other?
            # For simplicity, extract the closest block as name
            name = best_line['text']
            # used_indices.add(best_idx) # Optional: don't reuse name? 
            # Often one name maps to one price, so yes mark as used
            
            menus.append({
                "name": name,
                "price": p_val
            })
            
    return menus

if __name__ == "__main__":
    import uvicorn
    # Running on port 8003
    uvicorn.run(app, host="0.0.0.0", port=8003)
