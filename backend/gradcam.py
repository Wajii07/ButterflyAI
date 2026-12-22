"""Grad-CAM explainability for the nested EfficientNetB0 species classifier."""

import base64
from io import BytesIO
import logging

from matplotlib import colormaps
import numpy as np
from PIL import Image
import tensorflow as tf

logger = logging.getLogger(__name__)


def _encode_pil_png_data_uri(image: Image.Image) -> str:
    """Encode a PIL Image as a PNG data URI."""
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    encoded = base64.b64encode(buffer.getvalue()).decode("ascii")
    return f"data:image/png;base64,{encoded}"


class GradCAMExplainer:
    """Computes Grad-CAM heatmaps and overlays from EfficientNetB0's top_conv layer."""

    def __init__(
        self,
        species_model: tf.keras.Model,
        backbone_layer_name: str = "efficientnetb0",
        target_layer_name: str = "top_conv",
        overlay_alpha: float = 0.4,
    ):
        self.target_layer_name = target_layer_name
        self.overlay_alpha = overlay_alpha

        backbone_idx = None
        for idx, layer in enumerate(species_model.layers):
            if layer.name == backbone_layer_name:
                backbone_idx = idx
                break

        if backbone_idx is None:
            raise ValueError(
                f"Backbone layer '{backbone_layer_name}' not found in species model."
            )

        self.pre_backbone_layers = species_model.layers[:backbone_idx]
        backbone = species_model.layers[backbone_idx]
        self.head_layers = species_model.layers[backbone_idx + 1 :]

        target_layer = backbone.get_layer(target_layer_name)
        self.backbone_grad_model = tf.keras.Model(
            inputs=backbone.inputs,
            outputs=[target_layer.output, backbone.output],
        )

    def _compute_heatmap(
        self,
        preprocessed_species_batch: np.ndarray,
        class_index: int,
    ) -> np.ndarray:
        """Compute a normalized [0, 1] 2D Grad-CAM heatmap for class_index."""
        x = tf.convert_to_tensor(preprocessed_species_batch, dtype=tf.float32)
        for layer in self.pre_backbone_layers:
            x = layer(x, training=False)

        with tf.GradientTape() as tape:
            conv_outputs, backbone_out = self.backbone_grad_model(x, training=False)
            tape.watch(conv_outputs)

            out = backbone_out
            for layer in self.head_layers:
                out = layer(out, training=False)

            class_score = out[:, class_index]

        grads = tape.gradient(class_score, conv_outputs)
        if grads is None:
            raise RuntimeError("Grad-CAM gradients are None.")

        pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))
        heatmap = tf.reduce_sum(conv_outputs[0] * pooled_grads, axis=-1)
        heatmap = tf.nn.relu(heatmap)

        max_val = tf.reduce_max(heatmap)
        if float(max_val) <= 1e-8:
            raise RuntimeError("Grad-CAM produced zero activation.")

        heatmap = heatmap / max_val
        return heatmap.numpy()

    def generate(
        self,
        preprocessed_species_batch: np.ndarray,
        original_image: Image.Image,
        class_index: int,
    ) -> dict:
        """Generate Grad-CAM heatmap and overlay PNG data URIs.

        Never raises; on failure returns available=False so the caller can
        preserve the species prediction.
        """
        try:
            heatmap = self._compute_heatmap(preprocessed_species_batch, class_index)

            orig_rgb = original_image.convert("RGB")
            orig_w, orig_h = orig_rgb.size

            heatmap_uint8 = np.uint8(np.clip(heatmap * 255.0, 0, 255))
            heatmap_resized = Image.fromarray(heatmap_uint8, mode="L").resize(
                (orig_w, orig_h),
                resample=Image.Resampling.BILINEAR,
            )
            heatmap_norm = np.asarray(heatmap_resized, dtype=np.float32) / 255.0

            colormap = colormaps["jet"]
            heatmap_rgba = colormap(heatmap_norm)
            heatmap_rgb = np.uint8(heatmap_rgba[:, :, :3] * 255.0)

            orig_array = np.asarray(orig_rgb, dtype=np.float32)
            overlay_array = (
                (1.0 - self.overlay_alpha) * orig_array
                + self.overlay_alpha * heatmap_rgb.astype(np.float32)
            )
            overlay_uint8 = np.uint8(np.clip(overlay_array, 0, 255))

            overlay_img = Image.fromarray(overlay_uint8, mode="RGB")
            heatmap_img = Image.fromarray(heatmap_rgb, mode="RGB")

            return {
                "available": True,
                "target_layer": self.target_layer_name,
                "overlay_base64": _encode_pil_png_data_uri(overlay_img),
                "heatmap_base64": _encode_pil_png_data_uri(heatmap_img),
                "error": None,
            }
        except Exception as exc:
            logger.exception("Grad-CAM generation failed: %s", exc)
            return {
                "available": False,
                "target_layer": self.target_layer_name,
                "overlay_base64": None,
                "heatmap_base64": None,
                "error": "Grad-CAM explanation could not be generated for this image.",
            }
