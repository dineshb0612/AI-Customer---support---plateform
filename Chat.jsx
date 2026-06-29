import { useState, useEffect } from "react";
import axios from "axios";

function Chat() {
  const userId = localStorage.getItem("user_id");

  const [message, setMessage] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:5000/history/${userId}`
      );

      setHistory(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  

  const sendMessage = async () => {
    if (!message.trim()) return;

    try {
      setLoading(true);
      await axios.post(
        "http://127.0.0.1:5000/chat",
        {
          message,
          user_id: userId,
        }
      );

      setMessage("");

      await loadHistory();
setLoading(false);
    } catch (error) {
      setLoading(false);
      console.log(error);
      alert("Error connecting backend");
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div
      style={{
        maxWidth: "900px",
        margin: "20px auto",
        padding: "20px",
        display: "flex",
        flexDirection: "column",
        height: "95vh",
      }}
    >
       <h1
  style={{
    textAlign: "center",
    marginBottom: "8px",
  }}
>
  AI Customer Support
</h1>

<p
  style={{
    textAlign: "center",
    color: "#6b7280",
    fontSize: "15px",
    marginBottom: "25px",
  }}
>
  Powered by React • Flask • Groq AI • Google Search
</p>

       <div
  style={{
    display: "flex",
    justifyContent: "flex-end",
    marginBottom: "20px",
  }}
>
  <button
    onClick={logout}
    style={{
      background: "#ef4444",
      color: "#fff",
      border: "none",
      padding: "10px 18px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "15px",
      fontWeight: "600",
      boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    }}
    onMouseOver={(e) => (e.target.style.background = "#dc2626")}
    onMouseOut={(e) => (e.target.style.background = "#ef4444")}
  >
    Logout
    </button>
     </div>

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          border: "1px solid #ddd",
          borderRadius: "10px",
          padding: "15px",
          marginBottom: "15px",
          background: "#fafafa",
        }}
      >
        {history.length === 0 ? (
          <p style={{ textAlign: "center", color: "#777" }}>
            No chats yet.
          </p>
        ) : (
          history.map((chat) => (
            <div
              key={chat[0]}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                marginBottom: "20px",
              }}
            >

               <div
                style={{
                  alignSelf: "flex-end",
                  background: "#2563eb",
                  color: "#fff",
                  padding: "12px 16px",
                  borderRadius: "18px",
                  maxWidth: "75%",
                  wordBreak: "break-word",
                }}
              >
                {chat[1]}
              </div>

              <div
        style={{
            alignSelf: "flex-start",
            background: "#f3f4f6",
            color: "#111827",
            padding: "14px 18px",
            borderRadius: "18px",
            maxWidth: "70%",
            wordBreak: "break-word",
            lineHeight: "1.6",
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
        }}
        >
                {chat[2]}
              </div>
            </div>
          ))
        )}
                {loading && (
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              marginBottom: "15px",
            }}
          >
            <div
              style={{
                background: "#e5e7eb",
                color: "#111",
                padding: "12px 16px",
                borderRadius: "18px",
                maxWidth: "220px",
                fontStyle: "italic",
              }}
            >
              🤖 AI is typing...
            </div>
          </div>
        )}
      </div>
      
      <div
     style={{
        display: "flex",
        gap: "10px",
        alignItems: "center",
        padding: "15px",
        borderTop: "1px solid #ddd",
        background: "#fff",
        position: "sticky",
        bottom: 0,
        zIndex: 10,
      }}
>
        
          <input
          type="text"
          placeholder="Type your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          style={{
            flex: 1,
            minWidth: "220px",
            padding: "12px",
            fontSize: "16px",
          }}
        />

        <button
  onClick={sendMessage}
  style={{
    background: "#2563eb",
    color: "#fff",
    border: "none",
    padding: "12px 24px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    boxShadow: "0 2px 6px rgba(37,99,235,0.3)",
    transition: "0.2s",
  }}
  onMouseOver={(e) => (e.target.style.background = "#1d4ed8")}
  onMouseOut={(e) => (e.target.style.background = "#2563eb")}
>
  Send
</button>
        
      </div>
    </div>
  );
}

export default Chat;
  