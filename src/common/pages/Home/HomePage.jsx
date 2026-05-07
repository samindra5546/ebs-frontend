import React, { useState, useRef, useEffect } from 'react';
import styles from './chatbot.module.css';
import { DEV_AI_ACCOUNTING_BASE_URL } from '../../../constants/envVariables';

const HomePage = () => {
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Please specify the period you would like the VAT summary for in YYYY-MM format (e.g., 2026-01).',
      time: 'sometimes ago'
    }
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // need to change to axios
  const sendMessage = async (customText) => {
    const messageText = customText || input;
    if (!messageText.trim()) return;

    const userMessage = {
      role: 'user',
      text: messageText,
      time: 'just now'
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch(`${DEV_AI_ACCOUNTING_BASE_URL}/ai/accounting`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ question: messageText })
      });

      const data = await res.json();
      console.log(data);

      const botMessage = {
        role: 'bot',
        text: data.answer || 'No response',
        time: 'just now'
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: 'Something went wrong',
          time: 'just now'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div id="general-homepage">
        <div id="general-homepage__background">
          <div id="general-homepage__background__content" />
        </div>
      </div>

      {/* Floating Chat Button */}
      {!isOpen && (
        <div className={styles.chatButton} onClick={() => setIsOpen(!isOpen)}>
          💬
        </div>
      )}

      {/* Chat Box (conditionally rendered) */}
      {isOpen && (
        <div className={styles.container}>
          <div className={styles.chatCard}>
            {/* Header */}
            <div className={styles.header}>
              ✨ AI Accountant
              <span
                className={styles.closeButton}
                onClick={() => setIsOpen(false)}>
                <i
                  type={'button'}
                  className="material-icons material-icons--ad">
                  close
                </i>
              </span>
            </div>

            {/* Messages */}
            <div className={styles.messages}>
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`${styles.messageRow} ${styles[msg.role]}`}>
                  <div className={`${styles.message} ${styles[msg.role]}`}>
                    {msg.text}
                  </div>
                  <span className={styles.time}>{msg.time}</span>
                </div>
              ))}

              {loading && <div className={styles.time}>Typing...</div>}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            {/* <div style={styles.quickActions}>
              {[
                'Check invoices',
                'Cash flow',
                'Alerts',
                'VAT summary',
                'Trends'
              ].map((item) => (
                <button
                  key={item}
                  style={styles.chip}
                  onClick={() => sendMessage(item)}>
                  {item}
                </button>
              ))}
            </div> */}

            {/* Input */}
            <div className={styles.inputBox}>
              <input
                className={styles.input}
                placeholder="Ask about your finances..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              />
              <button className={styles.sendBtn} onClick={() => sendMessage()}>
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

