from flask import Flask, request, jsonify
from flask_cors import CORS
from db import db, cursor
import jwt
import datetime
from dotenv import load_dotenv
import os
import requests
from groq import Groq

load_dotenv()

client = Groq(
    api_key=os.getenv("GROQ_API_KEY")
)

SERPER_API_KEY = os.getenv("SERPER_API_KEY")

app = Flask(__name__)
app.config["SECRET_KEY"] = "mysecretkey"

CORS(app)


def search_google(query):
    url = "https://google.serper.dev/search"

    headers = {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json"
    }

    payload = {
        "q": query
    }

    response = requests.post(
        url,
        headers=headers,
        json=payload,
        timeout=10
    )

    return response.json()


@app.route("/")
def home():
    return {
        "message": "Backend Running"
    }


@app.route("/test")
def test():
    return {
        "message": "Test Route Working"
    }


@app.route("/register", methods=["POST"])
def register():
    data = request.json

    name = data["name"]
    email = data["email"]
    password = data["password"]

    query = """
    INSERT INTO users(name,email,password)
    VALUES(%s,%s,%s)
    """

    cursor.execute(
        query,
        (
            name,
            email,
            password
        )
    )

    db.commit()

    return jsonify({
        "message": "User Registered Successfully"
    })


@app.route("/login", methods=["POST"])
def login():
    data = request.json

    email = data["email"]
    password = data["password"]

    query = """
    SELECT *
    FROM users
    WHERE email=%s
    AND password=%s
    """

    cursor.execute(
        query,
        (
            email,
            password
        )
    )

    user = cursor.fetchone()

    if user:
        token = jwt.encode(
            {
                "email": email,
                "user_id": user[0],
                "exp": datetime.datetime.utcnow() + datetime.timedelta(days=1)
            },
            app.config["SECRET_KEY"],
            algorithm="HS256"
        )

        return jsonify({
            "message": "Login Success",
            "token": token,
            "user_id": user[0]
        })

    return jsonify({
        "message": "Invalid Credentials"
    })

@app.route("/chat", methods=["POST"])
def chat():
    data = request.json

    message = data["message"]
    user_id = data["user_id"]

    search_text = ""

    try:
        search_data = search_google(message)

        if "organic" in search_data:
            for item in search_data["organic"][:3]:
                search_text += (
                    f"Title: {item.get('title', '')}\n"
                    f"Snippet: {item.get('snippet', '')}\n\n"
                )

    except Exception:
        search_text = ""

    response = client.chat.completions.create(
        model="llama-3.1-8b-instant",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are an AI Customer Support Assistant. "
                    "Use the latest Google search results whenever they are available. "
                    "If search results are provided, prefer them over your internal knowledge. "
                    "If no search results are available, answer normally."
                )
            },
            {
                "role": "user",
                "content": f"""
User Question:
{message}

Latest Google Search Results:
{search_text}
"""
            }
        ]
    )

    ai_response = response.choices[0].message.content

    query = """
    INSERT INTO chat_history
    (
        user_message,
        ai_response,
        user_id
    )
    VALUES
    (
        %s,
        %s,
        %s
    )
    """

    cursor.execute(
        query,
        (
            message,
            ai_response,
            user_id
        )
    )

    db.commit()

    return jsonify({
        "user_message": message,
        "ai_response": ai_response
    })


@app.route("/history/<int:user_id>", methods=["GET"])
def history(user_id):

    query = """
    SELECT *
    FROM chat_history
    WHERE user_id=%s
    ORDER BY id DESC
    """

    cursor.execute(
        query,
        (user_id,)
    )

    chats = cursor.fetchall()

    return jsonify(chats)

if __name__ == "__main__":
    app.run(debug=True)