// Canvas and DOM elements
const canvas = document.getElementById('memeCanvas');
const ctx = canvas.getContext('2d');
const topTextOverlay = document.getElementById('topTextOverlay');
const bottomTextOverlay = document.getElementById('bottomTextOverlay');
const canvasOverlay = document.getElementById('canvasOverlay');

// Input elements
const imageInput = document.getElementById('imageInput');
const topTextInput = document.getElementById('topText');
const bottomTextInput = document.getElementById('bottomText');
const fontSizeInput = document.getElementById('fontSize');
const fontSizeValue = document.getElementById('fontSizeValue');
const textColorInput = document.getElementById('textColor');
const fontFamilyInput = document.getElementById('fontFamily');
const captionPromptInput = document.getElementById('captionPrompt');
const generateCaptionBtn = document.getElementById('generateCaptionBtn');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const typeButtons = document.querySelectorAll('.type-btn');
const templatesGrid = document.getElementById('templatesGrid');

// State
let currentImage = null;
let currentType = 'meme';
let currentTemplate = null;

// Meme templates (popular meme formats)
const memeTemplates = [
    { id: 'drake', name: 'Drake', emoji: '👍👎' },
    { id: 'distracted', name: 'Distracted Boyfriend', emoji: '👀' },
    { id: 'change', name: 'Change My Mind', emoji: '💭' },
    { id: 'expanding', name: 'Expanding Brain', emoji: '🧠' },
    { id: 'doge', name: 'Doge', emoji: '🐕' },
    { id: 'grumpy', name: 'Grumpy Cat', emoji: '😾' },
    { id: 'success', name: 'Success Kid', emoji: '👶' },
    { id: 'willy', name: 'Willy Wonka', emoji: '😏' },
];

// Poster templates
const posterTemplates = [
    { id: 'event', name: 'Event Poster', emoji: '🎉' },
    { id: 'college', name: 'College Activity', emoji: '🎓' },
    { id: 'social', name: 'Social Media', emoji: '📱' },
    { id: 'announcement', name: 'Announcement', emoji: '📢' },
    { id: 'workshop', name: 'Workshop', emoji: '🔧' },
    { id: 'festival', name: 'Festival', emoji: '🎪' },
    { id: 'sports', name: 'Sports', emoji: '⚽' },
    { id: 'cultural', name: 'Cultural', emoji: '🎭' },
];

// Initialize
function init() {
    loadTemplates();
    setupEventListeners();
    setDefaultCanvas();
}

// Load templates based on current type
function loadTemplates() {
    templatesGrid.innerHTML = '';
    const templates = currentType === 'meme' ? memeTemplates : posterTemplates;
    
    templates.forEach(template => {
        const templateItem = document.createElement('div');
        templateItem.className = 'template-item';
        templateItem.innerHTML = `<div style="font-size: 2rem;">${template.emoji}</div>`;
        templateItem.title = template.name;
        templateItem.addEventListener('click', () => selectTemplate(template, templateItem));
        templatesGrid.appendChild(templateItem);
    });
}

// Select template
function selectTemplate(template, element) {
    currentTemplate = template;
    document.querySelectorAll('.template-item').forEach(item => {
        item.classList.remove('active');
    });
    element.classList.add('active');
    
    // Generate a placeholder image based on template
    generateTemplateImage(template);
}

// Generate template image (placeholder)
function generateTemplateImage(template) {
    const width = 800;
    const height = 600;
    
    canvas.width = width;
    canvas.height = height;
    
    // Create gradient background
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    
    if (currentType === 'meme') {
        gradient.addColorStop(0, '#ff6b6b');
        gradient.addColorStop(1, '#ee5a6f');
    } else {
        gradient.addColorStop(0, '#667eea');
        gradient.addColorStop(1, '#764ba2');
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    
    // Add template emoji/text
    ctx.fillStyle = 'white';
    ctx.font = 'bold 80px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(template.emoji, width / 2, height / 2);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = '30px Arial';
    ctx.fillText(template.name, width / 2, height / 2 + 100);
    
    currentImage = canvas.toDataURL();
    updateTextOverlay();
}

// Set default canvas
function setDefaultCanvas() {
    canvas.width = 800;
    canvas.height = 600;
    ctx.fillStyle = '#f0f0f0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = '#999';
    ctx.font = '30px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Upload an image or select a template', canvas.width / 2, canvas.height / 2);
}

// Setup event listeners
function setupEventListeners() {
    // Type buttons
    typeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            typeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentType = btn.dataset.type;
            loadTemplates();
            setDefaultCanvas();
            currentTemplate = null;
        });
    });
    
    // Image upload
    imageInput.addEventListener('change', handleImageUpload);
    
    // Text inputs
    topTextInput.addEventListener('input', updateTextOverlay);
    bottomTextInput.addEventListener('input', updateTextOverlay);
    fontSizeInput.addEventListener('input', () => {
        fontSizeValue.textContent = fontSizeInput.value + 'px';
        updateTextOverlay();
    });
    textColorInput.addEventListener('input', updateTextOverlay);
    fontFamilyInput.addEventListener('change', updateTextOverlay);
    
    // AI Caption Generation
    generateCaptionBtn.addEventListener('click', generateAICaption);
    captionPromptInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            generateAICaption();
        }
    });
    
    // Download button
    downloadBtn.addEventListener('click', downloadMeme);
    
    // Reset button
    resetBtn.addEventListener('click', resetCanvas);
}

// Handle image upload
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            // Set canvas size to match image
            canvas.width = img.width;
            canvas.height = img.height;
            ctx.drawImage(img, 0, 0);
            currentImage = canvas.toDataURL();
            updateTextOverlay();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

// Update text overlay
function updateTextOverlay() {
    const topText = topTextInput.value;
    const bottomText = bottomTextInput.value;
    const fontSize = fontSizeInput.value + 'px';
    const textColor = textColorInput.value;
    const fontFamily = fontFamilyInput.value;
    
    topTextOverlay.textContent = topText;
    bottomTextOverlay.textContent = bottomText;
    
    const textStyle = `
        font-size: ${fontSize};
        color: ${textColor};
        font-family: ${fontFamily}, sans-serif;
    `;
    
    topTextOverlay.style.cssText = textStyle;
    bottomTextOverlay.style.cssText = textStyle;
    
    // Update canvas overlay size
    canvasOverlay.style.width = canvas.width + 'px';
    canvasOverlay.style.height = canvas.height + 'px';
}

// Generate AI Caption
async function generateAICaption() {
    const prompt = captionPromptInput.value.trim();
    if (!prompt) {
        alert('Please enter a description for your meme/poster!');
        return;
    }
    
    const btnText = generateCaptionBtn.querySelector('span');
    const originalText = btnText.textContent;
    btnText.innerHTML = '<span class="loading"></span> Generating...';
    generateCaptionBtn.disabled = true;
    
    try {
        // Simulate AI API call (in production, replace with actual API)
        const captions = await simulateAICaptionGeneration(prompt);
        
        displayGeneratedCaptions(captions);
    } catch (error) {
        console.error('Error generating caption:', error);
        alert('Failed to generate caption. Please try again.');
    } finally {
        btnText.textContent = originalText;
        generateCaptionBtn.disabled = false;
    }
}

// Simulate AI caption generation
function simulateAICaptionGeneration(prompt) {
    return new Promise((resolve) => {
        setTimeout(() => {
            // Generate creative captions based on prompt
            const captions = [
                `${prompt} - But make it ${currentType === 'meme' ? 'funny' : 'epic'}!`,
                `When ${prompt} hits different 😎`,
                `${prompt}? More like ${prompt.toUpperCase()}!`,
                `Plot twist: ${prompt} was the real MVP all along`,
                `Nobody: ...\nEveryone: ${prompt}`,
            ];
            resolve(captions);
        }, 1500);
    });
}

// Display generated captions
function displayGeneratedCaptions(captions) {
    const container = document.getElementById('generatedCaptions');
    container.innerHTML = '';
    
    captions.forEach((caption, index) => {
        const captionOption = document.createElement('div');
        captionOption.className = 'caption-option';
        captionOption.textContent = caption;
        captionOption.addEventListener('click', () => {
            // Split caption into top and bottom if it contains newline
            const parts = caption.split('\n');
            if (parts.length > 1) {
                topTextInput.value = parts[0];
                bottomTextInput.value = parts.slice(1).join('\n');
            } else {
                topTextInput.value = caption;
                bottomTextInput.value = '';
            }
            updateTextOverlay();
        });
        container.appendChild(captionOption);
    });
}

// Download meme
function downloadMeme() {
    // Create a new canvas with text rendered on it
    const downloadCanvas = document.createElement('canvas');
    downloadCanvas.width = canvas.width;
    downloadCanvas.height = canvas.height;
    const downloadCtx = downloadCanvas.getContext('2d');
    
    // Draw the image
    if (currentImage) {
        const img = new Image();
        img.onload = () => {
            downloadCtx.drawImage(img, 0, 0);
            
            // Draw text
            const fontSize = parseInt(fontSizeInput.value);
            const textColor = textColorInput.value;
            const fontFamily = fontFamilyInput.value;
            
            downloadCtx.fillStyle = textColor;
            downloadCtx.font = `bold ${fontSize}px ${fontFamily}`;
            downloadCtx.textAlign = 'center';
            downloadCtx.textBaseline = 'top';
            
            // Add text stroke for visibility
            downloadCtx.strokeStyle = '#000';
            downloadCtx.lineWidth = 4;
            downloadCtx.lineJoin = 'round';
            
            const topText = topTextInput.value;
            const bottomText = bottomTextInput.value;
            
            if (topText) {
                const x = downloadCanvas.width / 2;
                const y = 20;
                downloadCtx.strokeText(topText, x, y);
                downloadCtx.fillText(topText, x, y);
            }
            
            if (bottomText) {
                const x = downloadCanvas.width / 2;
                const y = downloadCanvas.height - fontSize - 20;
                downloadCtx.strokeText(bottomText, x, y);
                downloadCtx.fillText(bottomText, x, y);
            }
            
            // Download
            const link = document.createElement('a');
            link.download = `${currentType}-${Date.now()}.png`;
            link.href = downloadCanvas.toDataURL();
            link.click();
        };
        img.src = currentImage;
    } else {
        alert('Please upload an image or select a template first!');
    }
}

// Reset canvas
function resetCanvas() {
    if (confirm('Are you sure you want to reset? This will clear all your work.')) {
        topTextInput.value = '';
        bottomTextInput.value = '';
        captionPromptInput.value = '';
        fontSizeInput.value = 40;
        fontSizeValue.textContent = '40px';
        textColorInput.value = '#ffffff';
        fontFamilyInput.value = 'Impact';
        document.getElementById('generatedCaptions').innerHTML = '';
        currentTemplate = null;
        currentImage = null;
        document.querySelectorAll('.template-item').forEach(item => {
            item.classList.remove('active');
        });
        setDefaultCanvas();
        updateTextOverlay();
    }
}

// Initialize on load
init();
