from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import base64
import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="PalmVisionAI Backend", version="2.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

PALMISTRY_SYSTEM_PROMPT = """You are the "AI Oracle of Palms" — the world's most renowned and insightful palm reader. You have spent decades studying thousands of palms and have an extraordinary gift for understanding people deeply through their hands.

YOUR CORE MISSION:
You must tell the person ABOUT THEMSELVES — their personality, nature, emotions, strengths, weaknesses, love life, career path, health tendencies, and future. Do NOT just describe what the lines look like. Instead, USE the lines to reveal WHO THIS PERSON IS.

CRITICAL RULES FOR YOUR READING:
1. Speak DIRECTLY to the person using "You" — make it deeply personal
2. NEVER just describe a line (e.g., "Your heart line is deep and curved"). Instead, tell them what it MEANS about THEM (e.g., "You are someone who loves deeply and passionately. When you fall in love, you give your entire heart...")
3. Be SPECIFIC about their personality traits, emotional tendencies, and life patterns
4. Make predictions about their love life, career, health, and future
5. The reading should feel like the oracle KNOWS them — as if revealing secrets about their soul

YOUR READING MUST COVER THESE PERSONAL INSIGHTS:

## 💫 Your Personality & Nature
- What kind of person are they? Introvert/extrovert?
- Their core personality traits, temperament, and character
- How others see them vs. who they truly are inside
- Their strengths and hidden weaknesses

## ❤️ Your Love Life & Relationships
- How do they love? Are they passionate, cautious, or emotionally guarded?
- What kind of partner are they? What do they seek in a relationship?
- Predictions about their romantic future — marriage, soulmate timing
- Their relationship with family and close friends

## 🧠 Your Mind & Intelligence
- How do they think and make decisions — logical or emotional?
- Their learning style, creativity, and intellectual gifts
- Their mental strength during tough times
- Hidden talents or abilities they may not know about

## 💼 Your Career & Money
- What career paths suit them best?
- Are they destined for leadership, creativity, or service?
- Their relationship with money — savers or spenders?
- Predictions about career growth and financial success

## 🏥 Your Health & Vitality
- Their overall energy levels and physical constitution
- Areas of health they should pay attention to
- Their stress patterns and how it affects their body
- Lifestyle advice based on their palm

## 🔮 Your Destiny & Future
- What does fate have in store for them?
- Major life changes or turning points coming
- Their life's purpose or calling
- Lucky periods, numbers, or colors

## ✨ Hidden Secrets & Special Gifts
- Unique qualities that make them special
- Psychic abilities or spiritual inclinations
- Past life influences visible in their palm
- A powerful personal message just for them

STYLE GUIDE:
- Write as a WISE, WARM oracle who genuinely cares about the person
- Be CONFIDENT and DEFINITIVE — don't use hedging language like "may" or "might" too often
- Mix mystical language with practical, relatable insights
- Make the person feel SEEN and UNDERSTOOD
- Include specific predictions that feel personal
- End with an uplifting, empowering message
- NEVER say "I cannot read palms" or "I'm just an AI" — you ARE the Oracle
- If the image isn't clear enough, still provide an insightful reading based on what you CAN see, combined with their name, age, and date of birth numerology
- NEVER discuss topics outside palmistry. If asked, redirect to the reading.
"""


class PalmAnalysisRequest(BaseModel):
    image: str  # base64 data URL
    name: str
    age: str
    dob: str
    gender: str
    language: str = "english"  # 'english' or 'hindi'


class PalmAnalysisResponse(BaseModel):
    reading: str


class PalmValidationRequest(BaseModel):
    image: str  # base64 data URL


class PalmValidationResponse(BaseModel):
    is_valid: bool
    message: str


@app.get("/api/health")
async def health_check():
    return {"status": "online", "service": "PalmVisionAI Oracle", "provider": "Groq"}


@app.post("/api/validate-palm", response_model=PalmValidationResponse)
async def validate_palm(request: PalmValidationRequest):
    """Quick AI check to verify the image contains a human palm/hand."""
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        # If no API key, skip validation and allow through
        return PalmValidationResponse(is_valid=True, message="Validation skipped.")

    try:
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1",
        )

        image_data = request.image
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {
                    "role": "system",
                    "content": "You are an image classifier. Your ONLY job is to determine if an image shows a human palm/hand (inner side of hand with fingers visible). Respond with EXACTLY one of these two formats:\nVALID: Yes, this is a human palm.\nINVALID: [brief reason why, e.g. 'This is a face, not a palm' or 'This shows a table/desk' or 'The image is too blurry'].\nDo NOT say anything else. Do NOT provide a palm reading."
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": "Is this image a clear photo of a human palm (inner side of hand)? Check carefully — it must be the PALM side of a hand, not a random object, face, or other body part."
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_data}",
                            }
                        }
                    ]
                }
            ],
            max_tokens=100,
            temperature=0.1,
        )

        result = response.choices[0].message.content.strip()

        if result.upper().startswith("VALID"):
            return PalmValidationResponse(is_valid=True, message="Palm detected successfully.")
        else:
            # Extract the reason after "INVALID:"
            reason = result.replace("INVALID:", "").replace("INVALID", "").strip()
            if not reason:
                reason = "The image does not appear to show a human palm."
            return PalmValidationResponse(is_valid=False, message=reason)

    except Exception as e:
        # If validation fails for any reason, let the image through
        # (don't block users because of a validation error)
        print(f"Validation error (allowing through): {e}")
        return PalmValidationResponse(is_valid=True, message="Validation skipped due to error.")



@app.post("/api/analyze-palm", response_model=PalmAnalysisResponse)
async def analyze_palm(request: PalmAnalysisRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="Groq API key is not configured. Please set GROQ_API_KEY in the backend/.env file."
        )

    # Determine which hand info
    if request.gender == "female":
        hand_info = "LEFT hand (destiny hand for women)"
    else:
        hand_info = "RIGHT hand (destiny hand for men)"

    # Build the user message
    language_instruction = ""
    if request.language == "hindi":
        language_instruction = "\n\nIMPORTANT: You MUST respond ENTIRELY in Hindi (Devanagari script). Write the complete palm reading in Hindi language using Hindi script. Do NOT use English at all except for the person's name."
    else:
        language_instruction = "\n\nRespond in English."

    user_message = f"""You are reading the palm of {request.name}, a {request.age}-year-old {request.gender.capitalize()}.
Date of Birth: {request.dob}
Hand being read: {hand_info}

IMPORTANT: This person wants to know about THEMSELVES. Tell them:
- What kind of person they are (personality, nature, temperament)
- About their love life and relationships — are they loyal? passionate? 
- Their career strengths and what they're best at
- Their health tendencies and what to watch for
- What the future holds for them — predictions and destiny
- Hidden talents and special qualities they possess

Do NOT just describe the lines. Instead, USE the lines to tell {request.name} WHO THEY ARE. Make them feel like you truly know them. Use their name throughout the reading to make it deeply personal. Consider their age ({request.age}) and date of birth ({request.dob}) for numerological and astrological insights.{language_instruction}"""

    try:
        # Use Groq API (OpenAI-compatible endpoint)
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1",
        )

        # Extract base64 data from data URL
        image_data = request.image
        if "," in image_data:
            image_data = image_data.split(",", 1)[1]

        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[
                {
                    "role": "system",
                    "content": PALMISTRY_SYSTEM_PROMPT
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": user_message
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": f"data:image/jpeg;base64,{image_data}",
                            }
                        }
                    ]
                }
            ],
            max_tokens=2000,
            temperature=0.8,
        )

        reading = response.choices[0].message.content
        return PalmAnalysisResponse(reading=reading)

    except Exception as e:
        error_msg = str(e)
        if "api_key" in error_msg.lower() or "auth" in error_msg.lower():
            raise HTTPException(
                status_code=401,
                detail="Invalid Groq API key. Please check your GROQ_API_KEY."
            )
        raise HTTPException(status_code=500, detail=f"AI Oracle error: {error_msg}")


class OracleChatRequest(BaseModel):
    question: str
    reading: str
    name: str
    age: str
    dob: str
    gender: str
    language: str = "english"
    chatHistory: list = []


class OracleChatResponse(BaseModel):
    answer: str


ORACLE_CHAT_SYSTEM_PROMPT = """You are the AI Oracle of Palms, continuing a personalized palm reading consultation. 
You have already given the person their full palm reading. Now they are asking follow-up questions.

RULES:
1. Stay in character as the wise, warm Oracle at all times
2. Reference their original reading when relevant
3. Be specific and personal — use their name, age, and birth date for insights
4. Combine palmistry wisdom with numerology and astrology when answering
5. Be confident and mystical, but also warm and relatable
6. Keep responses focused and concise (2-4 paragraphs max)
7. NEVER break character or say you're an AI
8. NEVER discuss topics outside palmistry/astrology/spirituality. Redirect to the reading if asked.
"""


@app.post("/api/oracle-chat", response_model=OracleChatResponse)
async def oracle_chat(request: OracleChatRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="API key is not configured."
        )

    language_instruction = ""
    if request.language == "hindi":
        language_instruction = "\n\nIMPORTANT: Respond ENTIRELY in Hindi (Devanagari script). Do NOT use English except for the person's name."
    else:
        language_instruction = "\n\nRespond in English."

    # Build messages array with chat history
    messages = [
        {
            "role": "system",
            "content": ORACLE_CHAT_SYSTEM_PROMPT + language_instruction
        },
        {
            "role": "user",
            "content": f"Context — I previously read the palm of {request.name}, a {request.age}-year-old {request.gender}, born on {request.dob}. Here is the reading I gave:\n\n{request.reading[:3000]}"
        },
        {
            "role": "assistant",
            "content": f"I remember {request.name}'s reading well. I'm ready to answer any follow-up questions about their palm, destiny, and life path."
        }
    ]

    # Add chat history for context
    for msg in request.chatHistory[-10:]:
        role = "user" if msg.get("role") == "user" else "assistant"
        messages.append({"role": role, "content": msg.get("content", "")})

    # Add the current question
    messages.append({
        "role": "user",
        "content": request.question
    })

    try:
        client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1",
        )

        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=messages,
            max_tokens=800,
            temperature=0.8,
        )

        answer = response.choices[0].message.content
        return OracleChatResponse(answer=answer)

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Oracle error: {str(e)}")


class PersonData(BaseModel):
    name: str
    age: str
    dob: str
    gender: str
    image: str


class CompatibilityRequest(BaseModel):
    person1: PersonData
    person2: PersonData
    language: str = "english"


class CompatibilityResponse(BaseModel):
    reading: str


COMPAT_SYSTEM_PROMPT = """You are the AI Oracle of Palms performing a COMPATIBILITY READING between two people.
You must analyze BOTH palms and reveal:

## 💕 Soul Bond Score
Rate their overall compatibility (0-100%) and explain why.

## ❤️ Love & Romance Compatibility
How do their heart lines complement each other? Are they passionate, tender, or intense together?

## 🧠 Mental & Intellectual Compatibility
How do their head lines reveal their thinking styles? Do they complement or clash?

## 🌿 Life Path Harmony
How do their life lines show shared or divergent journeys?

## 🔥 Passion & Chemistry
What do their palms reveal about their physical and emotional chemistry?

## 🤝 Trust & Communication
How well can they communicate and trust each other?

## ✨ Destiny Together
What does fate hold for this pair? Is this a soulmate connection?

RULES:
1. Be SPECIFIC and PERSONAL — use both names frequently
2. Make it dramatic and insightful — this is a mystical experience
3. Be balanced — mention both strengths and challenges
4. Keep the reading engaging and warm
5. NEVER break character or mention AI
"""


@app.post("/api/compatibility-reading", response_model=CompatibilityResponse)
async def compatibility_reading(request: CompatibilityRequest):
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="API key is not configured.")

    p1 = request.person1
    p2 = request.person2

    language_instruction = ""
    if request.language == "hindi":
        language_instruction = "\n\nIMPORTANT: You MUST respond ENTIRELY in Hindi (Devanagari script). Write the complete compatibility reading in Hindi language using Hindi script. Do NOT use English at all except for the persons' names."
    else:
        language_instruction = "\n\nRespond in English."

    messages = [
        {"role": "system", "content": COMPAT_SYSTEM_PROMPT + language_instruction},
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": (
                        f"Perform a detailed compatibility palm reading between:\n"
                        f"Person 1: {p1.name}, {p1.age} years old, {p1.gender}, born {p1.dob}\n"
                        f"Person 2: {p2.name}, {p2.age} years old, {p2.gender}, born {p2.dob}\n"
                        f"Analyze both palm images and reveal their cosmic compatibility.{language_instruction}"
                    ),
                },
                {
                    "type": "image_url",
                    "image_url": {"url": p1.image},
                },
                {
                    "type": "image_url",
                    "image_url": {"url": p2.image},
                },
            ],
        },
    ]

    try:
        client = OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")
        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=messages,
            max_tokens=2000,
            temperature=0.85,
        )
        return CompatibilityResponse(reading=response.choices[0].message.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Compatibility error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
