import requests
import json
import base64
import sys

BASE_URL = 'http://127.0.0.1:8000/api'
HEADERS = {
    'X-API-KEY': 'secret123',
    'Content-Type': 'application/json'
}

# 1. Start Session
def test_start_session():
    data = {
        "host_app_id": "web_app",
        "product_id": "chair123",
        "product_name": "Ergonomic Chair",
        "model_url": "http://127.0.0.1:8000/3D-model/chair.glb",
        "scale": 1.0
    }
    response = requests.post(f"{BASE_URL}/session/start/", json=data, headers=HEADERS)
    print("Start Session Response:", response.status_code, response.text)
    if response.status_code != 201:
        sys.exit(1)
    return response.json().get('session_id')

# 2. Get Model Data
def test_get_model_data(session_id):
    data = {
        "session_id": session_id
    }
    response = requests.post(f"{BASE_URL}/model/load/", json=data, headers=HEADERS)
    print("Get Model Data Response:", response.status_code, response.text)
    if response.status_code != 200:
        sys.exit(1)

# 3. Save Capture
def test_save_capture(session_id):
    # Dummy base64 image data (1x1 gif)
    dummy_img = "data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw=="
    data = {
        "session_id": session_id,
        "captured_image": dummy_img
    }
    response = requests.post(f"{BASE_URL}/capture/save/", json=data, headers=HEADERS)
    print("Save Capture Response:", response.status_code, response.text)
    if response.status_code != 201:
        sys.exit(1)

# 4. Get Captures
def test_get_captures():
    response = requests.get(f"{BASE_URL}/capture/list/", headers=HEADERS)
    print("Get Captures Response:", response.status_code, response.text)
    if response.status_code != 200:
        sys.exit(1)

if __name__ == "__main__":
    session_id = test_start_session()
    if session_id:
        test_get_model_data(session_id)
        test_save_capture(session_id)
    test_get_captures()
    print("All tests passed.")
