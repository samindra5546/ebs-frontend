import React, { useState , useRef, useEffect } from "react";

const HomePage = () => {
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Please specify the period you would like the VAT summary for in YYYY-MM format (e.g., 2026-01).",
      time: "about 18 hours ago",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (customText) => {
    const messageText = customText || input;
    if (!messageText.trim()) return;

    const userMessage = {
      role: "user",
      text: messageText,
      time: "just now",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:8000/ai/accounting", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: messageText }),
      });

      const data = await res.json();
      console.log(data);

      const botMessage = {
        role: "bot",
        text: data.answer || "No response",
        time: "just now",
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "Something went wrong",
          time: "just now",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Your actual homepage (unchanged) */}
      <div id="general-homepage">
        <div id="general-homepage__background">
          <div id="general-homepage__background__content" />
        </div>
      </div>

      {/* Floating Chat Button */}
      <div style={styles.chatButton} onClick={() => setIsOpen(!isOpen)}>
        💬
      </div>

      {/* Chat Box (conditionally rendered) */}
      {isOpen && (
        <div style={styles.container}>
          <div style={styles.chatCard}>
            {/* Header */}
            <div style={styles.header}>
              ✨ AI Accountant
              <span
                style={{ cursor: "pointer" }}
                onClick={() => setIsOpen(false)}
              >
                ✖
              </span>
            </div>

            {/* Messages */}
            <div style={styles.messages}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems:
                      msg.role === "user" ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      ...styles.message,
                      background:
                        msg.role === "user"
                          ? "linear-gradient(135deg,#0ea5a4,#0f172a)"
                          : "#f1f5f9",
                      color: msg.role === "user" ? "#fff" : "#111",
                    }}
                  >
                    {msg.text}
                  </div>
                  <span style={styles.time}>{msg.time}</span>
                </div>
              ))}

              {loading && <div style={styles.time}>Typing...</div>}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div style={styles.quickActions}>
              {[
                "Check invoices",
                "Cash flow",
                "Alerts",
                "VAT summary",
                "Trends",
              ].map((item) => (
                <button
                  key={item}
                  style={styles.chip}
                  onClick={() => sendMessage(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {/* Input */}
            <div style={styles.inputBox}>
              <input
                style={styles.input}
                placeholder="Ask about your finances..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              />
              <button style={styles.sendBtn} onClick={() => sendMessage()}>
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HomePage;

/* 🎨 Styles */
const styles = {
  chatButton: {
    position: "fixed",
    bottom: "60px",
    right: "20px",
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "linear-gradient(135deg,#6366f1,#4f46e5)",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "24px",
    cursor: "pointer",
    boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
    zIndex: 1000,
  },
  container: {
    position: "fixed",
    bottom: "60px",
    right: "90px",
  },
  chatCard: {
    width: "360px",
    height: "520px",
    background: "#fff",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  header: {
    padding: "14px",
    fontWeight: "600",
    borderBottom: "1px solid #eee",
    display: "flex",
    justifyContent: "space-between",
  },
  messages: {
    flex: 1,
    padding: "12px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  message: {
    padding: "10px 14px",
    borderRadius: "14px",
    maxWidth: "80%",
  },
  time: {
    fontSize: "11px",
    color: "#64748b",
    marginTop: "4px",
  },
  quickActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "8px",
    padding: "10px",
  },
  chip: {
    padding: "6px 10px",
    borderRadius: "20px",
    border: "1px solid #ddd",
    background: "#f8fafc",
    cursor: "pointer",
    fontSize: "12px",
  },
  inputBox: {
    display: "flex",
    borderTop: "1px solid #eee",
    padding: "8px",
  },
  input: {
    flex: 1,
    border: "1px solid #ddd",
    borderRadius: "10px",
    padding: "10px",
    outline: "none",
  },
  sendBtn: {
    marginLeft: "8px",
    background: "#6366f1",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    padding: "10px 14px",
    cursor: "pointer",
  },
};