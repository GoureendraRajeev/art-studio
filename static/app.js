document.addEventListener('DOMContentLoaded', () => {
    const styleBtns = document.querySelectorAll('.style-btn');
    const promptInput = document.getElementById('promptInput');
    const generateBtn = document.getElementById('generateBtn');
    const gallery = document.getElementById('gallery');
    const aspectRatioSelect = document.getElementById('aspectRatio');
    const qualitySelect = document.getElementById('quality');
    const imageCountSelect = document.getElementById('imageCount');
    const negativePromptInput = document.getElementById('negativePrompt');
    const seedInput = document.getElementById('seed');
    const randomizeBtn = document.getElementById('randomizeBtn');
    const progressContainer = document.getElementById('progressContainer');
    const progressBar = document.getElementById('progressBar');
    const errorMessage = document.getElementById('errorMessage');

    let currentStyle = 'Photo';

    // Style Selection
    styleBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            styleBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentStyle = btn.dataset.style;
        });
    });

    // Randomize Seed
    randomizeBtn.addEventListener('click', () => {
        seedInput.value = Math.floor(Math.random() * 1000000);
    });

    // Keyboard shortcut CMD/CTRL + Enter
    promptInput.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
            handleGenerate();
        }
    });

    generateBtn.addEventListener('click', handleGenerate);

    async function handleGenerate() {
        const prompt = promptInput.value.trim();
        if (!prompt) {
            showError("Please enter a prompt.");
            return;
        }

        hideError();
        const count = parseInt(imageCountSelect.value);
        gallery.dataset.count = count;
        gallery.innerHTML = '';
        
        // Show skeleton loaders
        for (let i = 0; i < count; i++) {
            const skeleton = document.createElement('div');
            skeleton.className = 'image-card skeleton';
            
            // Set correct aspect ratio visually for skeletons
            const ar = aspectRatioSelect.value;
            if (ar === '16:9') skeleton.style.aspectRatio = '16/9';
            if (ar === '9:16') skeleton.style.aspectRatio = '9/16';

            gallery.appendChild(skeleton);
        }

        generateBtn.disabled = true;
        progressContainer.style.display = 'block';
        
        // Simulate progress bar moving
        let progress = 0;
        const interval = setInterval(() => {
            if (progress < 90) {
                progress += Math.random() * 10;
                progressBar.style.width = `${Math.min(progress, 90)}%`;
            }
        }, 300);

        const payload = {
            prompt: prompt,
            style: currentStyle,
            aspectRatio: aspectRatioSelect.value,
            quality: qualitySelect.value,
            count: count,
            negativePrompt: negativePromptInput.value,
            seed: seedInput.value ? parseInt(seedInput.value) : null
        };

        try {
            const response = await fetch('/api/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Failed to generate images");
            }

            const data = await response.json();
            clearInterval(interval);
            progressBar.style.width = '100%';
            
            setTimeout(() => {
                progressContainer.style.display = 'none';
                progressBar.style.width = '0%';
                renderImages(data.images);
                generateBtn.disabled = false;
            }, 500);

        } catch (error) {
            clearInterval(interval);
            progressContainer.style.display = 'none';
            showError(error.message);
            gallery.innerHTML = ''; // Clear skeletons
            generateBtn.disabled = false;
        }
    }

    function renderImages(imagesData) {
        gallery.innerHTML = ''; // Clear skeletons
        
        imagesData.forEach((data, index) => {
            const card = document.createElement('div');
            card.className = 'image-card';
            
            const img = document.createElement('img');
            img.src = data.url;
            img.alt = data.revised_prompt || 'Generated image';
            
            const ar = data.metadata.aspect_ratio;
            if (ar === '16:9') card.style.aspectRatio = '16/9';
            if (ar === '9:16') card.style.aspectRatio = '9/16';

            const overlay = document.createElement('div');
            overlay.className = 'image-overlay';
            
            const saveBtn = document.createElement('button');
            saveBtn.className = 'save-btn';
            saveBtn.textContent = 'Download';
            saveBtn.onclick = () => downloadImage(data.url, `generation_${Date.now()}_${index}.jpg`);
            
            overlay.appendChild(saveBtn);
            card.appendChild(img);
            card.appendChild(overlay);
            
            gallery.appendChild(card);
        });
    }

    async function downloadImage(url, filename) {
        try {
            const response = await fetch(url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(blobUrl);
        } catch (err) {
            console.error('Error downloading image', err);
            alert('Failed to download image.');
        }
    }

    function showError(msg) {
        errorMessage.textContent = msg;
        errorMessage.style.display = 'block';
    }

    function hideError() {
        errorMessage.style.display = 'none';
    }
});
