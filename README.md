# PromptCraft AI 🚀

PromptCraft AI is a premium prompt engineering workspace that helps developers, creators, and AI enthusiasts transform simple ideas into professional, high-performing prompts for ChatGPT, Gemini, Claude, Midjourney, and more.

Built as a high-fidelity single-page web app with a modern dark-mode glassmorphic interface, PromptCraft AI communicates directly with the Gemini API client-side, keeping your credentials and prompts private.

---

## 📸 Screenshots

### Workspace Dashboard
![PromptCraft AI Dashboard](assets/homepage.png)

### API Configuration
![API Settings](assets/settings.png)

---

## 🔄 Prompt Engineering Workflow

The diagram below outlines the data flow and compilation workflow within the PromptCraft AI workspace:

```mermaid
graph TD
    A[Input Draft Prompt] --> B{Detect Placeholders?}
    B -->|Yes| C[Extract [variables] or {{variables}}]
    B -->|No| D[Tuning Parameters & Sliders]
    C --> E[Render Dynamic Form Fields]
    E --> F[User Fills Variable Values]
    F --> G[Compile Completed Prompt]
    D --> H[Apply Quick Action Modifiers]
    G --> H
    H --> I[Execute Mode Action]
    I -->|Improve| J[Optimize via Gemini API]
    I -->|Explain| K[Analyze Structure via Gemini API]
    I -->|Convert| L[Translate Syntax via Gemini API]
    I -->|Playground| M[Test Output via Gemini API]
    J --> N[Render Markdown & Side-by-Side Diff]
    K --> O[Render Detailed Report]
    L --> P[Render Platform Code Block]
    M --> Q[Render Playground Terminal Output]
    N & O & P & Q --> R[Save to local History & Favorites]
```

---

## ✨ Features

- **Improve Prompts:** Automatically rewrites raw drafts into fully structured instructions specifying role, context, objectives, constraints, and few-shot formatting.
- **Explain Prompts:** Breaks down prompt linguistic construction, evaluates a checklist of strengths and weaknesses, and points out platform compatibility differences.
- **Convert Platform:** Translates prompts between platforms. Adjusts variables, structures, and outputs (e.g., formatting for ChatGPT markdown, Claude XML tag layout, or Midjourney visual parameters).
- **Dynamic Variable Extractor:** Automatically parses custom parameters from prompts (e.g. `[topic]` or `{{language}}`) and renders interactive input forms. Compiles inputs in real-time.
- **Tuning Sliders & Quick Actions:** Adjust AI creativity parameters (temperature), tone styles, or inject quick modifiers like "Force JSON Output" or "Step-by-Step Logic".
- **Interactive Playground:** Directly test your compiled prompts against the Gemini API in the built-in terminal emulator.
- **History & Favorites:** Saved history list persists in local browser storage, allowing you to easily recall, favorite, or restore past drafts back into the workspace.

---

## 🛠️ Setup & Local Running

1. **Clone the repository:**
   ```bash
   git clone https://github.com/MukulArora04/PromptCraft-AI.git
   cd PromptCraft-AI
   ```

2. **Run locally using Node.js:**
   We have included a zero-dependency local static file server.
   ```bash
   node server.js
   ```
   Open `http://localhost:8080` in your web browser.

---

## ☁️ Google Cloud Run Deployment

This project is fully dockerized and ready for Google Cloud Run.

### Prerequisites
- Install [Google Cloud SDK](https://cloud.google.com/sdk)
- Authenticate and set your active project:
  ```bash
  gcloud auth login
  gcloud config set project silver-ivy-501618-j6
  ```

### Direct Deployment
Run the following single command to build the image via Cloud Build and deploy it:
```bash
gcloud run deploy promptcraft-ai --source=. --region=us-central1 --allow-unauthenticated
```
Once deployed, Cloud Run will provide a secure public URL (HTTPS) hosting the application.
