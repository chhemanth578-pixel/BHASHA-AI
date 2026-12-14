
import httpx

from app.config import AI_API_KEY, AI_MODEL

SARVAM_API_URL = "https://api.sarvam.ai/v2/chat/completions"


async def generate_ai_response(message: str, language: str):
    if not AI_API_KEY:
        return "Sarvam AI is not connected yet. API credentials are required."

    model = AI_MODEL or "sarvam-105b-conversations"

    language_names = {
        "english": "English",
        "hindi": "Hindi",
        "telugu": "Telugu",
        "tamil": "Tamil",
        "kannada": "Kannada",
        "malayalam": "Malayalam",
        "bengali": "Bengali",
        "marathi": "Marathi",
        "gujarati": "Gujarati",
        "punjabi": "Punjabi",
    }

    selected_language = language_names.get(language, "English")

    payload = {
        "model": model,
        "messages": [
            {
                "role": "system",
                "content": (
                    f"You are BHASHA AI, a helpful assistant. "
                    f"Respond in {selected_language}. "
                    "Give clear, accurate and useful answers."
                ),
            },
            {
                "role": "user",
                "content": message,
            },
        ],
    }

    headers = {
        "api-subscription-key": AI_API_KEY,
        "Content-Type": "application/json",
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                SARVAM_API_URL,
                json=payload,
                headers=headers,
            )

            response.raise_for_status()
            result = response.json()

            return result["choices"][0]["message"]["content"]

    except httpx.HTTPStatusError as error:
        print("Sarvam HTTP status:", error.response.status_code)
        print("Sarvam response:", error.response.text)
        return "Sarvam AI returned an error. Please check the backend terminal."

    except httpx.RequestError:
        return "Unable to connect to Sarvam AI. Please try again."

    except (KeyError, IndexError, TypeError, ValueError):
        return "Sarvam AI returned an unexpected response."
