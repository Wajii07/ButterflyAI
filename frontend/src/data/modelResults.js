/**
 * ButterflyAI — Actual saved evaluation results from results_final/
 * Used as a typed reference and offline fallback when the FastAPI backend is not running.
 * Live data is fetched from GET /metrics and GET /models.
 */

export const PROJECT_HEADLINE_STATS = {
  supportedClasses: 100,
  efficientNetValAccuracy: 94.6,
  acceptedSpeciesTestAccuracy: 97.06,
  nonButterflyRejectionRate: 97.2,
  strictSystemTestSuccess: 91.5,
}

export const MODEL_COMPARISON_VALIDATION = [
  {
    id: 'original_single_layer_ann',
    model: 'Original Single-Layer ANN',
    family: 'ANN',
    valAccuracy: 1.0,
    valLoss: 4.6054,
    inputShape: '128×128×3',
    notes: 'Single Dense(100, Softmax) output layer without hidden representations; cannot capture spatial wing structure.',
  },
  {
    id: 'improved_single_layer_ann',
    model: 'Improved Single-Layer ANN',
    family: 'ANN',
    valAccuracy: 44.0,
    valLoss: 2.6209,
    inputShape: '128×128×3',
    notes: 'Updated single-layer baseline with improved preprocessing and regularization (12.6M parameters).',
  },
  {
    id: 'multilayer_ann',
    model: 'Multi-Layer ANN',
    family: 'MLP',
    valAccuracy: 33.2,
    valLoss: 2.7426,
    inputShape: '128×128×3',
    notes: 'Feedforward MLP with dense hidden layers and dropout (12.6M parameters); flattened pixels still lose 2D locality.',
  },
  {
    id: 'original_cnn',
    model: 'Original CNN',
    family: 'CNN',
    valAccuracy: 66.4,
    valLoss: 1.1649,
    inputShape: '128×128×3',
    notes: 'Custom convolutional network trained from scratch; captures local edges, spots, and venation patterns.',
  },
  {
    id: 'improved_cnn',
    model: 'Improved CNN',
    family: 'CNN',
    valAccuracy: 74.6,
    valLoss: 1.0162,
    inputShape: '128×128×3',
    notes: 'Deeper custom CNN with batch normalization, pooling, and dropout (481,828 parameters).',
  },
  {
    id: 'efficientnet_b0',
    model: 'EfficientNetB0',
    family: 'EfficientNetB0',
    valAccuracy: 94.6,
    valLoss: 0.2487,
    inputShape: '128×128×3 → 224×224×3',
    deployed: true,
    notes: 'ImageNet-pretrained EfficientNetB0 fine-tuned for 100-class Lepidoptera classification (4.41M parameters).',
  },
]

export const FINAL_SYSTEM_TEST_RESULTS = {
  binary_threshold: 0.8,
  species_threshold: 0.75,
  supported_classes: 100,
  positive_test_images: 500,
  negative_test_images: 500,
  outcomes: {
    'Correct Species': 429,
    'Incorrect Species': 13,
    'Uncertain Species': 34,
    'Rejected Butterflies': 24,
    'Rejected Other': 486,
    'Other Passed Detector': 14,
  },
  metrics: {
    'Species identification success (%)': 85.8,
    'Accepted species accuracy (%)': 97.06,
    'Species identification coverage (%)': 88.4,
    'Non-butterfly rejection rate (%)': 97.2,
    'Binary false positive rate (%)': 2.8,
    'Strict overall system success (%)': 91.5,
  },
}

export const SPECIES_TEST_RESULTS = {
  model: 'EfficientNetB0',
  test_accuracy: 94.4,
  macro_f1: 94.2,
  threshold: 0.75,
  coverage: 93.0,
  accepted_accuracy: 97.2,
}

export const RESULTS_FINAL_CHARTS = {
  efficientNetCurves: '/results-final/EfficientNetB0_Transfer_Learning_curves.png',
  improvedCnnCurves: '/results-final/Improved_CNN_curves.png',
  originalCnnCurves: '/results-final/Butterfly_CNN_curves.png',
  multiLayerCurves: '/results-final/Multi_Layer_ANN_curves.png',
  singleLayerV2Curves: '/results-final/Single_Layer_ANN_V2_curves.png',
  singleLayerCurves: '/results-final/Single_Layer_ANN_curves.png',
  binaryCnnCurves: '/results-final/Binary_CNN_curves.png',
  binaryConfusionMatrix: '/results-final/optimized_binary_confusion_matrix.png',
  finalSystemEvaluation: '/results-final/final_system_evaluation.png',
  gradcamComparison: '/results-final/gradcam/gradcam_comparison.png',
  gradcamOverlay: '/results-final/gradcam/gradcam_overlay.png',
}
