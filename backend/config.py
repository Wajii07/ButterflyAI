"""Configuration loading and validation constants for ButterflyAI backend."""

from dataclasses import dataclass
import json
from pathlib import Path
from typing import List


BASE_DIR = Path(__file__).resolve().parent.parent
MODELS_DIR = BASE_DIR / "models_final"
RESULTS_DIR = BASE_DIR / "results_final"

# Upload and image safety limits
MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
MAX_IMAGE_DIMENSION = 10000  # Max width or height in pixels
MAX_IMAGE_PIXELS = 50_000_000  # 50 MP decompression-bomb guard

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}
ALLOWED_PIL_FORMATS = {"JPEG", "PNG", "WEBP"}

CORS_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


@dataclass(frozen=True)
class AppConfig:
    """Runtime model paths, thresholds, and preprocessing parameters."""

    binary_model_path: Path
    species_model_path: Path
    binary_threshold: float
    species_threshold: float
    binary_input_size: tuple[int, int]
    binary_pre_resize: tuple[int, int]
    binary_pre_resize_antialias: bool
    species_input_size: tuple[int, int]
    class_names: List[str]
    binary_config_raw: dict
    species_config_raw: dict


def load_app_config(
    models_dir: Path = MODELS_DIR,
) -> AppConfig:
    """Load model configurations and class mappings from models_final JSON files."""
    binary_cfg_path = models_dir / "binary_config.json"
    species_cfg_path = models_dir / "species_config.json"
    class_names_path = models_dir / "class_names.json"

    with open(binary_cfg_path, "r", encoding="utf-8") as f:
        binary_cfg = json.load(f)

    with open(species_cfg_path, "r", encoding="utf-8") as f:
        species_cfg = json.load(f)

    with open(class_names_path, "r", encoding="utf-8") as f:
        class_names = json.load(f)

    binary_input = tuple(int(v) for v in binary_cfg["input_size"])
    binary_pre = tuple(int(v) for v in binary_cfg["pre_resize"])
    species_input = tuple(int(v) for v in species_cfg["image_size"])

    return AppConfig(
        binary_model_path=models_dir / binary_cfg["model"],
        species_model_path=models_dir / "efficientnet_final.keras",
        binary_threshold=float(binary_cfg["threshold"]),
        species_threshold=float(species_cfg["threshold"]),
        binary_input_size=(binary_input[0], binary_input[1]),
        binary_pre_resize=(binary_pre[0], binary_pre[1]),
        binary_pre_resize_antialias=bool(binary_cfg.get("pre_resize_antialias", True)),
        species_input_size=(species_input[0], species_input[1]),
        class_names=list(class_names),
        binary_config_raw=binary_cfg,
        species_config_raw=species_cfg,
    )
