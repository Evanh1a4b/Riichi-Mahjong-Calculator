# Third-party recognition assets

Mahjong tile detector: nikmomo/Mahjong-YOLO, models/nano/mahjong-yolon-best.onnx. Authors Zhen Zhang and Yiyun Huang. Upstream repository declares MIT; see MODEL-LICENSE.txt. Source: https://github.com/nikmomo/Mahjong-YOLO . The exact 37-class order is taken from the model's embedded names metadata; notebooks/data/processed/data.yaml in that repository is stale and is not used.

Inference runtime: Microsoft ONNX Runtime Web 1.20.1 (MIT), official npm package onnxruntime-web. See ORT-LICENSE.txt. Source: https://github.com/microsoft/onnxruntime/tree/v1.20.1/js/web . Runtime assets are self-hosted unchanged, loaded only on recognition.

The photo recognizer is an assistive detector. Tile styles, blur, glare and obstructions can cause missing or wrong detections. Users must review before importing. Photographs are processed inside the visitor's browser, are never uploaded, and are discarded on close.
