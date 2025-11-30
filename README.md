# llama-llm-image-describe

Feed images to an Ollama LLM vision model and get descriptions.

## Requirements
- Node.js v18 or newer (for global `fetch` and `fs/promises`)
- Ollama running locally with a vision-capable model (e.g., `llama3.2-vision`)

## Setup
1. Clone this repository or copy the files to your project directory.
2. Ensure you have Node.js v18+ installed:
   ```sh
   node --version
   ```
3. (Optional) Install dependencies (none required for basic usage):
   ```sh
   npm install
   ```
4. Make sure Ollama is running and the vision model is available:
   ```sh
   ollama run llama3.2-vision
   ```

## Usage

### Command Line

```sh
node describe-image.js <image-file>
```

Or using npm script:

```sh
npm run describe -- <image-file>
```

- Replace `<image-file>` with the path to your image (e.g., `image03.jpg`).
- The script will send the image to the Ollama API and print a description.

## Configuration
- The Ollama API endpoint and model name are set in `describe-image.js` as `BASE_URL` and `MODEL`.
- To use a different model or endpoint, edit those constants in the script.

## Example
```sh
node describe-image.js image03.jpg
```

## License
MIT
