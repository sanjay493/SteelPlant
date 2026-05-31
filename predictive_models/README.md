# Steel Plant Predictive Models

This folder contains Python scripts and mock modules that serve as stubs for predictive models used across different sections of a steel plant. As an open-source project, contributors can build upon these modules to train, evaluate, and integrate production-grade Machine Learning/Deep Learning models.

## Predictive Models Directory Layout

- `converter_drop_sensor/`: Predicts trace elements ($P, S, C, H$ in ppm) during the Basic Oxygen Furnace (BOF) blowing process.
- `reheating_furnace/`: Models slab thermal diffusion and controls fuel gas flow based on target discharge temperatures.
- `coal_blending/`: Solves linear programming optimization problems to compute coking coal blend ratios that minimize cost while respecting ash and mechanical strength limitations ($M_{40}, M_{10}$).
- `maintenance/`: Equipment health assessment models for tuyeres, cooling systems, and refractories.

---

## Guide to Integrating Real Models

To replace a mock/simulation endpoint in the FastAPI backend with a real predictive model:

1. **Model Training & Serialization**:
   - Save your trained PyTorch, TensorFlow, Scikit-learn, or XGBoost model as a serialized artifact (e.g., `model.onnx`, `model.pkl`, or `model.h5`).
   - Store the serialized files within their respective subdirectory (e.g., `predictive_models/converter_drop_sensor/weights/`).

2. **Define the Prediction Interface**:
   - Inside the model subdirectory, implement a `predict()` function that loads the weights, applies necessary scaling/pre-processing, executes model inference, and returns formatted outputs.
   - Example structure inside `converter_drop_sensor/predict.py`:
     ```python
     import onnxruntime as ort
     import numpy as np

     class ConverterPredictor:
         def __init__(self, model_path: str):
             self.session = ort.InferenceSession(model_path)
         
         def predict(self, temperature: float, initial_c: float, initial_si: float, initial_mn: float):
             # 1. Pre-process and scale inputs
             input_data = np.array([[temperature, initial_c, initial_si, initial_mn]], dtype=np.float32)
             # 2. Run Inference
             outputs = self.session.run(None, {"input": input_data})
             # 3. Format outputs (e.g. p_ppm, s_ppm, c_ppm, h_ppm)
             return {
                 "p_ppm": float(outputs[0][0]),
                 "s_ppm": float(outputs[1][0]),
                 ...
             }
     ```

3. **Wire into FastAPI**:
   - Import the predictor class in `backend/app/main.py` and instantiate it during app startup.
   - Update the respective endpoint (e.g., `/api/predict/converter`) to call the real predictor instead of the mock simulator.
