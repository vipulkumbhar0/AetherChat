from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from llm import generate_response

app = FastAPI()

# Allow frontend calls
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"status": "AetherChat backend running"}

@app.websocket("/ws/chat")
async def chat(websocket: WebSocket):
    await websocket.accept()

    while True:
        user_message = await websocket.receive_text()
        
        # Get AI response
        reply = generate_response(user_message)

        await websocket.send_text(reply)