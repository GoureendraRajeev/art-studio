import os
from flask import Flask, render_template, request, jsonify
import time
import random

app = Flask(__name__)

# Mock implementation of Imagen API call
def generate_image_mock(prompt, style, aspect_ratio, quality, seed):
    # Simulate network delay
    time.sleep(2)
    
    # In a real scenario, you'd call Vertex AI / Imagen API here:
    # client = aiplatform.gapic.PredictionServiceClient(...)
    # response = client.predict(...)
    
    # For now, return a placeholder image based on the prompt
    styles_map = {
        "Photo": "realistic",
        "Oil Paint": "oil-painting",
        "Watercolor": "watercolor",
        "Concept Art": "concept-art",
        "Anime": "anime",
        "Sketch": "sketch"
    }
    
    # Just returning a placeholder from unsplash or picsum
    # We add a random query param to prevent caching if seed is random
    seed_val = seed if seed else random.randint(1, 10000)
    image_url = f"https://picsum.photos/seed/{seed_val}/800/800"
    
    if aspect_ratio == "16:9":
        image_url = f"https://picsum.photos/seed/{seed_val}/800/450"
    elif aspect_ratio == "9:16":
        image_url = f"https://picsum.photos/seed/{seed_val}/450/800"

    return {
        "url": image_url,
        "revised_prompt": f"({style}) {prompt}",
        "metadata": {
            "seed": seed_val,
            "quality": quality,
            "aspect_ratio": aspect_ratio
        }
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/generate', methods=['POST'])
def generate():
    data = request.json
    prompt = data.get('prompt', '')
    style = data.get('style', 'Photo')
    aspect_ratio = data.get('aspectRatio', '1:1')
    quality = data.get('quality', 'Standard')
    count = data.get('count', 1)
    negative_prompt = data.get('negativePrompt', '')
    seed = data.get('seed', None)
    
    if not prompt:
        return jsonify({"error": "Prompt is required"}), 400
        
    results = []
    # Simulate parallel generation in backend for the mock
    for i in range(count):
        # If no specific seed, let it be random for each in the batch
        current_seed = seed if seed else random.randint(1, 1000000)
        res = generate_image_mock(prompt, style, aspect_ratio, quality, current_seed)
        results.append(res)
        
    return jsonify({"images": results})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
