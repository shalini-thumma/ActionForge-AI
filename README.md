# ActionForge AI 🚀

ActionForge AI is an AI-powered web application designed to generate intelligent and context-aware responses from user inputs. It leverages Generative AI capabilities to process notes, maintain contextual memory, and produce structured outputs in a professional format.

## Features

* AI-powered content generation using Google Gemini API
* FastAPI backend for high-performance API handling
* Interactive frontend using HTML, CSS, and JavaScript
* Context retention using memory-based architecture
* Dynamic prompt engineering for better AI responses
* Professional tone customization for generated outputs

## Tech Stack

### Backend

* Python
* FastAPI
* Uvicorn

### AI Integration

* Google Generative AI (Gemini API)

### Frontend

* HTML
* CSS
* JavaScript
* Jinja2 Templates

### Environment & Configuration

* Python Dotenv

---

## Project Structure

```bash
Actionforge-AI/
│
├── main.py                 # Main FastAPI application
├── memory.py              # Memory/context handling logic
├── prompts.py             # AI system prompts
│
├── templates/
│   ├── landing.html       # Landing page
│   └── index.html         # Dashboard page
│
├── static/
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── script.js
│
└── README.md
```

## Installation

Clone the repository:

```bash
git clone <repository-url>
cd Actionforge-AI
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and add your API key:

```env
GOOGLE_API_KEY=your_api_key_here
```

Run the application:

```bash
python main.py
```

Or using Uvicorn:

```bash
uvicorn main:app --reload
```

---

## How It Works

1. User enters notes/input through web interface
2. Input is processed using prompt engineering
3. AI model generates contextual response
4. Memory module stores relevant context
5. Output is displayed dynamically on dashboard

---

## Future Improvements

* User authentication
* Persistent database storage
* Conversation history tracking
* Advanced AI workflow automation
* Deployment on cloud platforms

---

## Author

Developed by **Shalini Thumma**

A Generative AI based academic project focused on intelligent response generation and contextual memory integration.
