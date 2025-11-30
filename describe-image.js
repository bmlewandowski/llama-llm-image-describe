// Usage: node describe-image.js <image-file>
// Requires Node v18+ (for global fetch and fs/promises)

import fs from 'fs/promises';
import path from 'path';

const BASE_URL = 'http://localhost:11434/api/generate';
const MODEL = 'llama3.2-vision';

async function main() {
    const [,, imagePath] = process.argv;
    if (!imagePath) {
        console.error('Usage: node describe-image.js <image-file>');
        process.exit(1);
    }

    // Read image file as base64
    let imageData;
    try {
        const absPath = path.resolve(imagePath);
        const file = await fs.readFile(absPath);
        imageData = file.toString('base64');
    } catch (err) {
        console.error('Failed to read image file:', err.message);
        process.exit(1);
    }

    // Build payload for Ollama vision model
    const payload = {
        model: MODEL,
        prompt: 'Describe what is in this image.',
        images: [imageData]
    };

    try {
        const res = await fetch(BASE_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const text = await res.text();
            throw new Error(`Ollama API error: ${res.status} - ${text}`);
        }
        // Handle streamed or chunked responses (NDJSON or text)
        if (res.body && res.body.getReader) {
            const reader = res.body.getReader();
            let decoder = new TextDecoder();
            let description = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                description += decoder.decode(value);
            }
            // Try to parse as JSON if possible
            // NDJSON: each line is a JSON object with a 'response' field
            let lines = description.split(/\r?\n/).filter(Boolean);
            let result = '';
            for (const line of lines) {
                try {
                    const obj = JSON.parse(line);
                    if (typeof obj.response === 'string') result += obj.response;
                } catch {}
            }
            if (result) {
                console.log('\nDescription:', result.trim());
            } else {
                console.log('\nRaw response:', description);
            }
        } else {
            // Fallback: try JSON, then text
            try {
                const data = await res.json();
                console.log('Description:', data.response || data);
            } catch (jsonErr) {
                const text = await res.text();
                console.warn('Response was not valid JSON, printing raw output:');
                console.log(text);
            }
        }
    } catch (err) {
        console.error('Failed to get description from Ollama:', err.message);
        process.exit(1);
    }
}

main();
