from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel
from typing import Optional

app = FastAPI()

class SessionRequest(BaseModel):
    host_app_id: str
    product_id: str
    product_name: str
    model_url: str
    scale: float = 1.0
    rotation: int = 0

class SessionResponse(BaseModel):
    id: str
    status: str

class ModelDataRequest(BaseModel):
    session_id: str

class ModelDataResponse(BaseModel):
    model_url: str
    scale: float
    rotation: int

@app.post("/api/session/start/", status_code=status.HTTP_201_CREATED, response_model=SessionResponse)
async def start_session(request: SessionRequest):
    # Process the request here
    print(f"Starting session for product: {request.product_name}")

    # Return a mock response
    return SessionResponse(id="session_12345", status="created")

@app.post("/api/model/load/", response_model=ModelDataResponse)
async def get_model_data(request: ModelDataRequest):
    # Process the request here
    print(f"Loading model data for session: {request.session_id}")

    # Return a mock response
    # In a real app, you'd lookup this data based on session_id
    return ModelDataResponse(
        model_url="https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/Duck/glTF-Binary/Duck.glb",
        scale=1.0,
        rotation=0
    )

if __name__ == "__main__":
    import uvicorn
    # Run with: uvicorn main:app --host 0.0.0.0 --port 8000
    uvicorn.run(app, host="0.0.0.0", port=8000)
