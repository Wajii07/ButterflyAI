# ButterflyAI

**Two-Stage Butterfly & Moth Detection, 100-Class Species Classification, and Grad-CAM Explainability**

ButterflyAI is a university deep learning research project upgraded from a 15-class midterm ANN prototype to a two-stage convolutional vision system covering **100 butterfly and moth species**, paired with a FastAPI backend and a React + Vite frontend.

---

## System Architecture

1. **Stage 1 — Binary CNN Detector (`models_final/binary_detector_v2.keras`)**
   - Preprocesses uploaded RGB images via TensorFlow resize `32×32` (`antialias=True`) → `128×128` (`float32`, `0–255` range).
   - Evaluates whether a butterfly or moth is present.
   - **Threshold (`0.80`):** Images below `80.0%` confidence are **rejected** immediately without running species classification.

2. **Stage 2 — EfficientNetB0 Species Classifier (`models_final/efficientnet_final.keras`)**
   - Preprocesses the original RGB image directly to `128×128` (`float32`, `0–255` range; internal `Resizing` layer scales to `224×224`).
   - Classifies across **100 butterfly and moth classes** (`models_final/class_names.json`).
   - **Threshold (`0.75`):** Predictions below `75.0%` confidence are marked **uncertain** with the top 3 candidate species; predictions `>= 75.0%` are **accepted**.

3. **Explainable AI — Grad-CAM (`top_conv`)**
   - For accepted predictions, gradients from the predicted class score are backpropagated to the nested `efficientnetb0` backbone's `top_conv` layer (`7×7×1280`) to produce a spatial attention heatmap and blended overlay.

---

## Evaluation Results (`results_final/`)

### Validation Set Comparison (`results_final/model_comparison.csv`)

| Model | Validation Accuracy (%) | Validation Loss |
|---|---:|---:|
| Original Single-Layer ANN | 1.00% | 4.6054 |
| Improved Single-Layer ANN | 44.00% | 2.6209 |
| Multi-Layer ANN (MLP) | 33.20% | 2.7426 |
| Original CNN | 66.40% | 1.1649 |
| Improved CNN | 74.60% | 1.0162 |
| **EfficientNetB0 (Deployed)** | **94.60%** | **0.2487** |

### Held-Out Test Set Evaluation

- **EfficientNetB0 Standalone Test (`results_final/species_test_results.json`):**
  - Test Accuracy: **94.40%**
  - Macro F1 Score: **94.20%**
  - Accepted Accuracy (at `0.75` threshold, `93.0%` coverage): **97.20%**
- **Two-Stage System Test (`results_final/final_system_results.json`, 500 positive + 500 negative images):**
  - **Accepted Species Accuracy:** **97.06%** (429 correct of 442 accepted)
  - **Non-Butterfly Rejection Rate:** **97.20%** (486 of 500 negative images rejected)
  - **Strict Overall System Test Success:** **91.50%** (`(429 + 486) / 1,000`)

---

## Project Structure

```text
ButterflyAI/
├── backend/
│   ├── main.py              # FastAPI app, lifespan model loading, endpoints
│   ├── config.py            # Paths, upload limits, JSON config loader
│   ├── preprocessing.py     # Image validation & model-specific TF preprocessing
│   ├── gradcam.py           # Grad-CAM heatmap & overlay generator (top_conv)
│   ├── model_service.py     # Two-stage inference pipeline
│   └── metrics_service.py   # Saved metrics & model catalog loader
├── frontend/
│   ├── public/
│   │   ├── images/          # Hero photography
│   │   ├── results-final/   # Evaluation charts & Grad-CAM samples
│   │   └── species/         # Specimen photos for all 100 classes
│   ├── src/
│   │   ├── api/             # butterflyApi.js client
│   │   ├── components/      # Navbar, Footer, ArchitectureDiagram, SpeciesPhoto
│   │   ├── data/            # modelResults.js, speciesMetadata.js, speciesList.js
│   │   └── pages/           # HomePage, IdentifyPage, SpeciesPage, InsightsPage, AboutPage
│   └── package.json
├── models_final/            # Trained .keras models & JSON configs
├── results_final/           # Saved CSV/JSON metrics & evaluation plots
├── requirements.txt         # Python backend dependencies
└── .gitignore
```

---

## Installation & Running Locally

### Prerequisites
- Python 3.10+ (tested on Python 3.12)
- Node.js 18+ and npm

### 1. Backend Setup
```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Start the FastAPI server (port `8000`):
```powershell
.venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
```

### 2. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```

Open `http://127.0.0.1:5173` in your browser.

---

## Technologies Used

- **Deep Learning:** TensorFlow, Keras, EfficientNetB0 Transfer Learning, Grad-CAM
- **Backend:** FastAPI, Uvicorn, Pillow, NumPy, Matplotlib
- **Frontend:** React 19, Vite, Tailwind CSS, React Router, Lucide Icons
