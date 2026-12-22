"""Metrics and model metadata loaders backed by results_final and models_final."""

import csv
import json
from pathlib import Path
from typing import Any, Dict, List

try:
    from .config import AppConfig, MODELS_DIR, RESULTS_DIR
except ImportError:
    from config import AppConfig, MODELS_DIR, RESULTS_DIR


def _read_csv_rows(path: Path) -> List[Dict[str, Any]]:
    """Read a CSV file and convert numeric strings to floats/ints where possible."""
    rows: List[Dict[str, Any]] = []
    with open(path, "r", encoding="utf-8", newline="") as f:
        reader = csv.DictReader(f)
        for raw_row in reader:
            parsed: Dict[str, Any] = {}
            for key, val in raw_row.items():
                if val is None:
                    parsed[key] = None
                    continue
                stripped = val.strip()
                try:
                    if "." in stripped:
                        parsed[key] = round(float(stripped), 4)
                    else:
                        parsed[key] = int(stripped)
                except ValueError:
                    parsed[key] = stripped
            rows.append(parsed)
    return rows


def load_metrics_payload(results_dir: Path = RESULTS_DIR) -> Dict[str, Any]:
    """Load saved validation and test metrics from results_final."""
    model_comparison = _read_csv_rows(results_dir / "model_comparison.csv")
    threshold_comparison = _read_csv_rows(results_dir / "threshold_comparison.csv")
    species_threshold_comparison = _read_csv_rows(
        results_dir / "species_threshold_comparison.csv"
    )

    with open(results_dir / "final_system_results.json", "r", encoding="utf-8") as f:
        final_system_results = json.load(f)

    with open(results_dir / "species_test_results.json", "r", encoding="utf-8") as f:
        species_test_results = json.load(f)

    return {
        "source_directory": "results_final",
        "validation_metrics": {
            "split": "validation",
            "description": (
                "Validation set performance across trained architectures and "
                "threshold sweeps used for model selection and threshold tuning."
            ),
            "model_comparison": model_comparison,
            "binary_threshold_sweep": threshold_comparison,
            "species_threshold_sweep": species_threshold_comparison,
        },
        "test_metrics": {
            "split": "test",
            "description": (
                "Held-out test set evaluation for EfficientNetB0 and the full "
                "two-stage detection + classification pipeline."
            ),
            "species_classifier": species_test_results,
            "two_stage_system": final_system_results,
        },
    }


def get_models_catalog(config: AppConfig, models_dir: Path = MODELS_DIR) -> Dict[str, Any]:
    """Return structured architecture metadata for all trained project models."""
    models = [
        {
            "id": "original_single_layer_ann",
            "name": "Original Single-Layer ANN",
            "family": "ANN",
            "role": "baseline",
            "deployed": False,
            "input_shape": [128, 128, 3],
            "output_classes": len(config.class_names),
            "artifact": None,
            "description": (
                "Baseline single-layer feedforward neural network evaluated on "
                "100-class species classification without hidden layers."
            ),
        },
        {
            "id": "improved_single_layer_ann",
            "name": "Improved Single-Layer ANN",
            "family": "ANN",
            "role": "baseline",
            "deployed": False,
            "input_shape": [128, 128, 3],
            "output_classes": len(config.class_names),
            "artifact": "models_final/single_layer_final_v2.keras",
            "artifact_exists": (models_dir / "single_layer_final_v2.keras").exists(),
            "parameters": 12608868,
            "description": (
                "Updated single-layer ANN trained on 128x128x3 RGB images across "
                "100 butterfly and moth species."
            ),
        },
        {
            "id": "multilayer_ann",
            "name": "Multi-Layer ANN (MLP)",
            "family": "MLP",
            "role": "experiment",
            "deployed": False,
            "input_shape": [128, 128, 3],
            "output_classes": len(config.class_names),
            "artifact": "models_final/multilayer_final.keras",
            "artifact_exists": (models_dir / "multilayer_final.keras").exists(),
            "parameters": 12632612,
            "description": (
                "Feedforward multilayer perceptron with dense hidden layers, "
                "normalization, and dropout for 100-class species classification."
            ),
        },
        {
            "id": "original_cnn",
            "name": "Original CNN",
            "family": "CNN",
            "role": "experiment",
            "deployed": False,
            "input_shape": [128, 128, 3],
            "output_classes": len(config.class_names),
            "artifact": None,
            "description": (
                "Initial convolutional neural network trained from scratch on "
                "128x128x3 RGB images for 100-class species classification."
            ),
        },
        {
            "id": "improved_cnn",
            "name": "Improved CNN",
            "family": "CNN",
            "role": "experiment",
            "deployed": False,
            "input_shape": [128, 128, 3],
            "output_classes": len(config.class_names),
            "artifact": "models_final/cnn_improved.keras",
            "artifact_exists": (models_dir / "cnn_improved.keras").exists(),
            "parameters": 481828,
            "description": (
                "Enhanced custom CNN with convolutional blocks, batch "
                "normalization, pooling, and dropout."
            ),
        },
        {
            "id": "binary_cnn",
            "name": "Binary Butterfly/Moth Detector (Binary CNN)",
            "family": "Binary CNN",
            "role": "production_stage_1",
            "deployed": True,
            "input_shape": [128, 128, 3],
            "preprocessing": (
                "RGB -> TF resize 32x32 (antialias=True) -> TF resize 128x128 -> "
                "float32 [0-255] (internal Rescaling layer)"
            ),
            "output_classes": 1,
            "positive_class": config.binary_config_raw.get("positive_class"),
            "negative_class": config.binary_config_raw.get("negative_class"),
            "threshold": config.binary_threshold,
            "artifact": f"models_final/{config.binary_config_raw['model']}",
            "artifact_exists": config.binary_model_path.exists(),
            "parameters": 110785,
            "description": (
                "Stage-1 convolutional binary classifier that filters out "
                "non-butterfly/non-moth images before species classification."
            ),
        },
        {
            "id": "efficientnet_b0",
            "name": "EfficientNetB0 Transfer Learning",
            "family": "EfficientNetB0",
            "role": "production_stage_2",
            "deployed": True,
            "input_shape": [128, 128, 3],
            "internal_resizing": [224, 224, 3],
            "preprocessing": (
                "Original RGB -> TF resize 128x128 -> float32 [0-255] "
                "(internal Resizing 224x224 and EfficientNetB0 normalization)"
            ),
            "output_classes": len(config.class_names),
            "threshold": config.species_threshold,
            "gradcam_layer": "top_conv",
            "artifact": "models_final/efficientnet_final.keras",
            "artifact_exists": config.species_model_path.exists(),
            "parameters": 4408327,
            "description": (
                "Stage-2 transfer-learning species classifier built on "
                "EfficientNetB0 with Grad-CAM explainability on top_conv."
            ),
        },
    ]

    return {
        "pipeline": {
            "name": "Two-Stage ButterflyAI Pipeline",
            "stage_1": "binary_cnn",
            "stage_2": "efficientnet_b0",
            "supported_species": len(config.class_names),
        },
        "models": models,
    }
