🛡️ Truth Guard – AI-Powered Fake News Detector

Truth Guard is an AI-powered Chrome extension that helps users detect fake or misleading news in real-time. It uses OCR (Optical Character Recognition) to read on-screen text, processes it through a fact-checking backend, and alerts the user if the content appears to be unreliable — all while maintaining a smooth and responsive user experience.

🚀 Features

✅ Real-Time Fake News Detection – Scans and analyzes on-screen content instantly.
✅ AI-Powered Fact-Checking – Uses machine learning models to verify information against trusted sources.
✅ Seamless Integration – Works directly in the browser via a floating overlay.
✅ OCR-Based Text Extraction – Reads text from any part of the screen using the Google ML Kit.
✅ User-Friendly Dashboard – Displays detection results, confidence score, and alert color indicators.
✅ Privacy First – Processes only necessary information; no personal data stored.

🧠 How It Works

The user activates Truth Guard via the Chrome toolbar.

The extension captures visible text using screen capture (MediaProjection API) and OCR.

Extracted text is sent to a backend API for AI-based fact verification.

The response is analyzed, and Truth Guard displays:

🟢 True/Verified

🟡 Unclear/Suspect

🔴 Fake/Manipulated

A visual overlay highlights detected content accordingly.

🧩 Tech Stack

Frontend: HTML, CSS, JavaScript
Backend: Flask / Node.js (depending on version)
ML/OCR: Google ML Kit, Python ML models
APIs: Custom API for fact verification
Extension APIs: Chrome Extension Manifest V3
UI Framework: Custom CSS + Overlay Components

🛠️ Installation

Clone the repository:

git clone https://github.com/priyaparihar2006/truth-guard-extension
cd truth-guard


Open Chrome → Go to chrome://extensions/

Turn on Developer Mode (top-right corner).

Click “Load unpacked” and select the project folder.

The Truth Guard icon 🛡️ will appear on your toolbar.

Click the icon to activate the extension.

🧪 Usage

Open any news article or post.

Click on the Truth Guard icon to start scanning.

Wait a few seconds while the system analyzes content.

View the real-time detection overlay with trust score.

⚙️ Folder Structure
truth-guard/
│
├── manifest.json          # Chrome extension config
├── background.js          # Background event handler
├── popup.html             # Main popup interface
├── popup.js               # Popup logic
├── content.js             # Injected script to analyze pages
├── styles/
│   └── style.css          # UI styling
├── assets/
│   ├── logo.png
│   └── icons/
└── README.md

🔐 Permissions Used

tabs – to access webpage content

activeTab – to run on the currently open tab

scripting – to inject scripts dynamically

storage – to save minimal preferences

notifications – to display results to the user

🌐 Backend API (Example)
POST /api/factcheck
{
  "text": "The earth is flat."
}


Response:

{
  "label": "Fake",
  "confidence": 0.95
}

🧑‍💻 Contributors

👩‍💻 Priya Parihar – Frontend, OCR Integration, System Design
👩‍💻 Ilma, Megha – Backend, ML Model, Testing

🏆 Recognition

Developed for Innovation Day 2025 at Sharda University, Agra.
Project showcased under the AI for Cyber Defense category.

💡 Future Enhancements

🔍 Integrate real-time fact-checking APIs (Google Fact Check Tools API)

🌐 Add multilingual support

📱 Develop Android version (under development)

🧩 Use deep learning for more accurate classification
