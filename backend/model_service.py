"""Two-stage butterfly detection and species classification service."""

from datetime import datetime, timezone
import logging
import os
from pathlib import Path
import tempfile

import numpy as np
from PIL import Image

# Ensure Keras has a writable cache directory in restricted environments
if "KERAS_HOME" not in os.environ and not os.access(Path.home(), os.W_OK):
    os.environ["KERAS_HOME"] = str(Path(tempfile.gettempdir()) / "keras")

import tensorflow as tf

try:
    from .config import AppConfig, load_app_config
    from .gradcam import GradCAMExplainer
    from .preprocessing import preprocess_for_binary, preprocess_for_species
except ImportError:
    from config import AppConfig, load_app_config
    from gradcam import GradCAMExplainer
    from preprocessing import preprocess_for_binary, preprocess_for_species

logger = logging.getLogger(__name__)


def _to_percent(prob: float) -> float:
    """Convert a [0, 1] probability into a rounded [0, 100] percentage."""
    clamped = max(0.0, min(1.0, float(prob)))
    return round(clamped * 100.0, 2)


def _empty_gradcam(target_layer: str = "top_conv") -> dict:
    return {
        "available": False,
        "target_layer": target_layer,
        "overlay_base64": None,
        "heatmap_base64": None,
        "error": None,
    }


class ModelService:
    """Manages loaded models and runs the two-stage inference pipeline."""

    def __init__(
        self,
        config: AppConfig,
        binary_model: tf.keras.Model,
        species_model: tf.keras.Model,
        explainer: GradCAMExplainer,
    ):
        self.config = config
        self.binary_model = binary_model
        self.species_model = species_model
        self.explainer = explainer
        self.loaded_at = datetime.now(timezone.utc).isoformat()

    @classmethod
    def load(cls) -> "ModelService":
        """Load configuration, models (compile=False), and Grad-CAM explainer once."""
        config = load_app_config()
        logger.info("Loading binary detector from %s", config.binary_model_path)
        binary_model = tf.keras.models.load_model(
            config.binary_model_path,
            compile=False,
        )

        logger.info("Loading species classifier from %s", config.species_model_path)
        species_model = tf.keras.models.load_model(
            config.species_model_path,
            compile=False,
        )

        explainer = GradCAMExplainer(
            species_model=species_model,
            backbone_layer_name="efficientnetb0",
            target_layer_name="top_conv",
        )
        return cls(
            config=config,
            binary_model=binary_model,
            species_model=species_model,
            explainer=explainer,
        )

    def predict(self, image: Image.Image) -> dict:
        """Run Stage 1 (binary detector) and Stage 2 (species + Grad-CAM)."""
        binary_thresh_pct = _to_percent(self.config.binary_threshold)
        species_thresh_pct = _to_percent(self.config.species_threshold)
        thresholds = {
            "binary": binary_thresh_pct,
            "species": species_thresh_pct,
        }

        # Stage 1: Binary butterfly / moth detection
        binary_batch = preprocess_for_binary(image, self.config)
        binary_raw = self.binary_model.predict(binary_batch, verbose=0)
        binary_prob = float(binary_raw[0][0])
        binary_confidence = _to_percent(binary_prob)

        if binary_prob < self.config.binary_threshold:
            return {
                "status": "rejected",
                "message": (
                    "No confident butterfly or moth was detected in the image "
                    f"(detector confidence: {binary_confidence:.2f}%, "
                    f"required: {binary_thresh_pct:.2f}%)."
                ),
                "predicted_species": None,
                "confidence": None,
                "species_confidence": None,
                "binary_confidence": binary_confidence,
                "thresholds": thresholds,
                "top_predictions": [],
                "gradcam": _empty_gradcam(self.explainer.target_layer_name),
            }

        # Stage 2: 100-class species classification using original RGB image
        species_batch = preprocess_for_species(image, self.config)
        species_probs = self.species_model.predict(species_batch, verbose=0)[0]

        top_indices = np.argsort(species_probs)[-3:][::-1]
        top_predictions = [
            {
                "species": self.config.class_names[int(idx)],
                "confidence": _to_percent(species_probs[int(idx)]),
            }
            for idx in top_indices
        ]

        top_idx = int(top_indices[0])
        top_prob = float(species_probs[top_idx])
        top_species = top_predictions[0]["species"]
        species_confidence = top_predictions[0]["confidence"]

        if top_prob < self.config.species_threshold:
            return {
                "status": "uncertain",
                "message": (
                    "Butterfly or moth detected, but the highest species confidence "
                    f"({species_confidence:.2f}%) is below the {species_thresh_pct:.2f}% "
                    "acceptance threshold."
                ),
                "predicted_species": None,
                "confidence": species_confidence,
                "species_confidence": species_confidence,
                "binary_confidence": binary_confidence,
                "thresholds": thresholds,
                "top_predictions": top_predictions,
                "gradcam": _empty_gradcam(self.explainer.target_layer_name),
            }

        # Accepted prediction: generate Grad-CAM explanation
        gradcam_result = self.explainer.generate(
            preprocessed_species_batch=species_batch,
            original_image=image,
            class_index=top_idx,
        )

        return {
            "status": "accepted",
            "message": "Butterfly or moth detected and species confidently identified.",
            "predicted_species": top_species,
            "confidence": species_confidence,
            "species_confidence": species_confidence,
            "binary_confidence": binary_confidence,
            "thresholds": thresholds,
            "top_predictions": top_predictions,
            "gradcam": gradcam_result,
        }
