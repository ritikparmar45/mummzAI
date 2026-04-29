# Mumzworld AI Guide: Pregnancy & Baby Assistant

**Submission for Mumzworld AI Intern | Track A**  
**Name:** Ritik  

> **Live Demo:** [https://mummz-ai.vercel.app/](https://mummz-ai.vercel.app/)
> **Loom Walkthrough (3 min):** [https://www.loom.com/share/fb0606b58f8f4653a5c46ebbe066467b](https://www.loom.com/share/fb0606b58f8f4653a5c46ebbe066467b)

## The Problem
Expecting mothers and new parents are often overwhelmed by the sheer volume of baby products and advice available. They frequently suffer from decision paralysis, unsure of what they specifically need during a particular pregnancy week or baby age. 

## The Solution
An AI-powered, stage-wise assistant built specifically for Mumzworld. It curates a safe list of products based on the user's exact stage (e.g., Week 13-24, or 6-12 Months), and uses a Large Language Model to select the best 3-5 products, providing a highly personalized reason for *why* the mother needs them right now. 

It provides this guidance in both **English and Modern Standard Arabic**, directly fulfilling the dual-language requirement of the Middle Eastern market.

---

## Architecture, Tooling & Workflow

I designed this prototype to be blazingly fast, modular, and extremely easy to test.

### 1. The Data Layer (Mock Catalog)
- **`data/dataset.json`**: Instead of scraping external sites (as per instructions), I built a rich, mock JSON dataset of ~30 Mumzworld-style products categorized by safe stages (e.g., "Week 1–12", "0–3 months").

### 2. The Backend API (Node.js & Express)
- Acts as the secure middleman. 
- **Workflow**: When a request comes in, the backend determines the user's "Stage" and heavily filters the `dataset.json`. **Only products strictly approved for that stage are passed to the AI.** This prevents the AI from hallucinating unsafe products for newborns.
- Connects to the **Groq API** for ultra-fast, low-latency inference.

### 3. The AI Layer (Llama 3.3 70b via Groq)
- **Model**: `llama-3.3-70b-versatile`
- **Why this model?**: It has exceptional reasoning capabilities, strict JSON output adherence, and highly fluent Arabic translation capabilities.
- **Workflow**: The LLM is prompted to act as a Mumzworld assistant. It analyzes the filtered list of safe products, selects 3-5, writes comforting reasoning, adds expert care tips, and translates the entire payload into strict Modern Standard Arabic.

### 4. The Frontend (React + Vite)
- A sleek, modern, "New Baby & Mummy" themed UI built with React.
- Uses soft pastel pinks, rounded typography (`Quicksand`), and smooth animations to provide a premium e-commerce feel.
- Features an instant English / Arabic toggle to test the multilingual output gracefully.

---

## Evaluations

I built a custom automated evaluation suite (`scripts/evaluate.js`) to rigorously test the AI's behavior across 10 different edge cases.

**To run the evals:**
```bash
node scripts/evaluate.js
```

**Evaluation Metrics & Results (10/10 Passed):**
1. **JSON Validity**: 100% (Strict JSON mode enforces proper API responses).
2. **Correctness**: 100% (The backend safely maps boundary cases like Week 1 vs Week 40).
3. **Reasoning Quality**: 100% (The AI successfully justifies its product choices based on the stage context).
4. **Uncertainty Handling**: 100% (The prompt logic strictly returns `"I don't know"` if an invalid input or out-of-bounds stage is provided, preventing hallucinations).

---

## Tradeoffs & Future Improvements

1. **Local JSON vs Database**: 
   - *Tradeoff*: For this prototype, I used a static `dataset.json` file. It's incredibly fast for prototyping but doesn't scale.
   - *Future*: In production, this would query a vector database (like Pinecone) or ElasticSearch connected to the live Mumzworld product catalog.
2. **Stateless API**:
   - *Tradeoff*: The API doesn't remember the user. Every request is a zero-shot prompt.
   - *Future*: Implement session tracking so the AI remembers what the mother bought in her first trimester when she reaches her third trimester.
3. **No Direct Checkout**:
   - *Tradeoff*: The UI just shows the products.
   - *Future*: Return actual Product IDs and render clickable "Add to Cart" buttons directly in the UI to drive immediate conversion.

---

## Setup & Run Instructions

**1. Install Dependencies**
```bash
npm install
cd frontend && npm install
cd ..
```

**2. Configure Environment**
Create a `.env` file in the root directory:
```env
GROQ_API_KEY=your_groq_api_key_here
PORT=3000
```

**3. Start the Backend**
```bash
node index.js
```

**4. Start the Frontend**
Open a new terminal:
```bash
cd frontend
npm run dev
```
Visit `http://localhost:5173` to test the UI!
