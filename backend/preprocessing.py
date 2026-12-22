"""Image validation and model-specific preprocessing utilities."""

from io import BytesIO
from typing import Optional

import numpy as np
from PIL import Image, UnidentifiedImageError
import tensorflow as tf

try:
    from .config import (
        ALLOWED_CONTENT_TYPES,
        ALLOWED_PIL_FORMATS,
        AppConfig,
        MAX_FILE_SIZE_BYTES,
        MAX_IMAGE_DIMENSION,
        MAX_IMAGE_PIXELS,
    )
except ImportError:
    from config import (
        ALLOWED_CONTENT_TYPES,
        ALLOWED_PIL_FORMATS,
        AppConfig,
        MAX_FILE_SIZE_BYTES,
        MAX_IMAGE_DIMENSION,
        MAX_IMAGE_PIXELS,
    )

# Guard Pillow against decompression bombs
Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS


class ImageValidationError(Exception):
    """Raised when an uploaded file fails validation or decoding."""

    def __init__(self, detail: str, status_code: int = 400):
        super().__init__(detail)
        self.detail = detail
        self.status_code = status_code


def validate_and_decode_image(
    content: bytes,
    content_type: Optional[str] = None,
) -> Image.Image:
    """Validate uploaded bytes and decode into an RGB PIL Image."""
    if content_type and content_type.lower() not in ALLOWED_CONTENT_TYPES:
        raise ImageValidationError(
            "Unsupported file type. Please upload a JPG, JPEG, PNG, or WebP image.",
            status_code=400,
        )

    if not content:
        raise ImageValidationError("Uploaded file is empty.", status_code=400)

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise ImageValidationError("Maximum image size is 5 MB.", status_code=413)

    try:
        with Image.open(BytesIO(content)) as img:
            if img.format not in ALLOWED_PIL_FORMATS:
                raise ImageValidationError(
                    "Unsupported image format. Please upload a JPG, JPEG, PNG, or WebP image.",
                    status_code=400,
                )

            width, height = img.size
            if width <= 0 or height <= 0:
                raise ImageValidationError("Invalid image dimensions.", status_code=400)

            if width > MAX_IMAGE_DIMENSION or height > MAX_IMAGE_DIMENSION:
                raise ImageValidationError(
                    f"Image dimensions ({width}x{height}) exceed the {MAX_IMAGE_DIMENSION}px limit.",
                    status_code=400,
                )

            if width * height > MAX_IMAGE_PIXELS:
                raise ImageValidationError(
                    "Image resolution is too large to process safely.",
                    status_code=400,
                )

            # Force full decode to catch truncated/corrupted payloads
            img.load()
            return img.convert("RGB")
    except ImageValidationError:
        raise
    except Image.DecompressionBombError:
        raise ImageValidationError(
            "Image resolution is too large to process safely.",
            status_code=400,
        )
    except (UnidentifiedImageError, OSError, ValueError):
        raise ImageValidationError(
            "Invalid or corrupted image file.",
            status_code=400,
        )


def preprocess_for_binary(image: Image.Image, config: AppConfig) -> np.ndarray:
    """Preprocess an RGB image for binary_detector_v2.

    Matches training: RGB -> TF resize to 32x32 (antialias=True) ->
    TF resize to 128x128 -> float32 -> batch dim, preserving 0-255 range.
    """
    img_array = np.asarray(image, dtype=np.float32)
    tensor = tf.convert_to_tensor(img_array, dtype=tf.float32)
    tensor = tf.image.resize(
        tensor,
        list(config.binary_pre_resize),
        antialias=config.binary_pre_resize_antialias,
    )
    tensor = tf.image.resize(tensor, list(config.binary_input_size))
    tensor = tf.cast(tensor, tf.float32)
    tensor = tf.expand_dims(tensor, axis=0)
    return tensor.numpy()


def preprocess_for_species(image: Image.Image, config: AppConfig) -> np.ndarray:
    """Preprocess an RGB image for EfficientNetB0 species classification.

    Matches training: original RGB -> TF resize to 128x128 -> float32 ->
    batch dim, preserving 0-255 range (no duplicate normalization).
    """
    img_array = np.asarray(image, dtype=np.float32)
    tensor = tf.convert_to_tensor(img_array, dtype=tf.float32)
    tensor = tf.image.resize(tensor, list(config.species_input_size))
    tensor = tf.cast(tensor, tf.float32)
    tensor = tf.expand_dims(tensor, axis=0)
    return tensor.numpy()
