"""ButterflyAI FastAPI backend with two-stage detection, classification, and Grad-CAM."""

from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware

try:
    from .config import CORS_ORIGINS, MAX_FILE_SIZE_BYTES
    from .metrics_service import get_models_catalog, load_metrics_payload
    from .model_service import ModelService
    from .preprocessing import ImageValidationError, validate_and_decode_image
except ImportError:
    from config import CORS_ORIGINS, MAX_FILE_SIZE_BYTES
    from metrics_service import get_models_catalog, load_metrics_payload
    from model_service import ModelService
    from preprocessing import ImageValidationError, validate_and_decode_image

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Load models, configurations, and saved metrics once at startup."""
    logger.info("Starting ButterflyAI backend and loading models...")
    model_service = ModelService.load()
    metrics_payload = load_metrics_payload()
    app.state.model_service = model_service
    app.state.metrics_payload = metrics_payload
    logger.info(
        "Models loaded successfully (%d species classes).",
        len(model_service.config.class_names),
    )
    yield
    logger.info("Shutting down ButterflyAI backend.")


app = FastAPI(
    title="ButterflyAI",
    description=(
        "Two-stage Butterfly and Moth Detection (Binary CNN) and Species "
        "Classification (EfficientNetB0) with Grad-CAM Explainability"
    ),
    version="2.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


def _get_model_service(request: Request) -> ModelService:
    service = getattr(request.app.state, "model_service", None)
    if service is None:
        raise HTTPException(
            status_code=503,
            detail="Models are not loaded yet. Please retry shortly.",
        )
    return service


@app.get("/")
def home(request: Request):
    """Basic service status and supported species count."""
    service = _get_model_service(request)
    return {
        "message": "ButterflyAI Backend is Running",
        "status": "success",
        "version": "2.0",
        "pipeline": "two-stage (Binary CNN -> EfficientNetB0 + Grad-CAM)",
        "total_species": len(service.config.class_names),
    }


@app.get("/health")
def health(request: Request):
    """Detailed health check for model readiness, thresholds, and runtime."""
    service = _get_model_service(request)
    return {
        "status": "healthy",
        "models_loaded": True,
        "loaded_at": service.loaded_at,
        "device": "CPU",
        "total_species": len(service.config.class_names),
        "binary_model": {
            "name": service.config.binary_model_path.name,
            "input_shape": list(service.config.binary_input_size) + [3],
            "threshold": service.config.binary_threshold,
        },
        "species_model": {
            "name": service.config.species_model_path.name,
            "input_shape": list(service.config.species_input_size) + [3],
            "threshold": service.config.species_threshold,
            "gradcam_layer": service.explainer.target_layer_name,
        },
    }


@app.get("/species")
def get_species(request: Request):
    """Return all 100 supported butterfly and moth classes."""
    service = _get_model_service(request)
    return {
        "species": service.config.class_names,
        "total": len(service.config.class_names),
    }


@app.get("/models")
def get_models(request: Request):
    """Return architecture metadata for all trained ButterflyAI models."""
    service = _get_model_service(request)
    return get_models_catalog(service.config)


@app.get("/metrics")
def get_metrics(request: Request):
    """Return saved validation and test metrics from results_final."""
    metrics = getattr(request.app.state, "metrics_payload", None)
    if metrics is None:
        raise HTTPException(
            status_code=503,
            detail="Evaluation metrics are not available.",
        )
    return metrics


@app.post("/predict")
async def predict(request: Request, file: UploadFile = File(...)):
    """Run two-stage butterfly detection, species classification, and Grad-CAM."""
    service = _get_model_service(request)

    try:
        content = await file.read(MAX_FILE_SIZE_BYTES + 1)
        image = validate_and_decode_image(
            content=content,
            content_type=file.content_type,
        )
    except ImageValidationError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.detail)
    except Exception:
        logger.exception("Unexpected error reading uploaded file.")
        raise HTTPException(
            status_code=400,
            detail="Unable to read the uploaded file.",
        )

    try:
        return service.predict(image)
    except Exception:
        logger.exception("Prediction pipeline failed.")
        raise HTTPException(
            status_code=500,
            detail="An internal error occurred during prediction.",
        )
