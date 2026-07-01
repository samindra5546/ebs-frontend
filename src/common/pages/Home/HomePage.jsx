import React, { useState, useRef, useEffect } from 'react';
import { Col, Row } from 'react-bootstrap';
import styles from './chatbot.module.css';
import { AI_ACCOUNTING_BASE_URL } from '../../../constants/ServerEndpoints';
import GMVTarget from '../../../adminPanel/components/Overview/GMVTarget';
import SalesConversion from '../../../adminPanel/components/Overview/SalesConversion';
import GMVWiseRatio from '../../../adminPanel/components/Overview/GMVWiseRatio';
import BookingWiseRatio from '../../../adminPanel/components/Overview/BookingWiseRatio';
import TotalNetRevenue from '../../../adminPanel/components/Overview/TotalNetRevenue';
import TripTypesDonutCharts from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TripTypesDonutCharts';
import TopRoutesBarChart from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TopRoutesBarChart';
import TopAirlinesBarChart from '../../../adminPanel/components/Overview/VerticalInsightsTabs/FlightVerticalInsightsComponents/TopAirlinesBarChart';
import RevenueExpensesTrend from '../../../accounting/dashboard/components/RevenueExpensesTrend';
import ExpenseBreakdown from '../../../accounting/dashboard/components/ExpenseBreakdown';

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
      const res = await fetch(`${AI_ACCOUNTING_BASE_URL}/ai/accounting`, {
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

      {/* Revenue vs Expenses trend + Expense Breakdown */}
      <Row className="g-3 mb-3">
        <Col xs={12} lg={8}>
          <RevenueExpensesTrend />
        </Col>
        <Col xs={12} lg={4}>
          <ExpenseBreakdown />
        </Col>
      </Row>

      {/* Row 1: Three metric donut cards */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <TotalNetRevenue
              data={{
                total: 1850000,
                domestic: 58,
                international: 42,
                domesticNetAmount: 1073000,
                internationalNetAmount: 777000
              }}
            />
          </div>
        </Col>
        
        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <GMVWiseRatio
              data={{
                total: 4250000,
                domestic: 65,
                international: 35,
                domesticNetAmount: 2762500,
                internationalNetAmount: 1487500
              }}
            />
          </div>
        </Col>
        <Col xs={12} md={4}>
          <div style={{ backgroundColor: '#fff' }} className="p-3 h-100">
            <BookingWiseRatio
              data={{
                total: 3120,
                domestic: 72,
                international: 28,
                domesticTotalTickets: 2246,
                internationalTotalTickets: 874
              }}
            />
          </div>
        </Col>
      </Row>

      {/* Row 2: Gauge + Trip-type donuts */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={5}>
          <div
            style={{ backgroundColor: '#fff', overflow: 'auto' }}
            className="p-3 h-100">
            <GMVTarget />
          </div>
        </Col>
        <Col xs={12} md={7}>
          <TripTypesDonutCharts
            insightData={{
              oneWayTicket: 1840,
              roundTripTicket: 950,
              multiCityTicket: 330,
              oneWayGMV: 2100000,
              roundTripGMV: 1450000,
              multiCityGMV: 700000,
              domesticTicket: 2246,
              internationalTicket: 874,
              domesticGMV: 2762500,
              internationalGMV: 1487500
            }}
          />
        </Col>
      </Row>

      {/* Row 3: Two bar charts */}
      <Row className="g-3 mb-3">
        <Col xs={12} md={6}>
          <TopRoutesBarChart
            data={[
              { routeName: 'DAC-CGP', totalRoute: 420 },
              { routeName: 'DAC-CXB', totalRoute: 380 },
              { routeName: 'DAC-ZYL', totalRoute: 310 },
              { routeName: 'DAC-JSR', totalRoute: 275 },
              { routeName: 'DAC-RJH', totalRoute: 240 },
              { routeName: 'DAC-SPD', totalRoute: 195 },
              { routeName: 'DAC-BZL', totalRoute: 160 }
            ]}
          />
        </Col>
        <Col xs={12} md={6}>
          <TopAirlinesBarChart
            data={[
              { airlineCode: 'BG', domesticTicket: 580, internationalTicket: 210 },
              { airlineCode: 'BS', domesticTicket: 420, internationalTicket: 95 },
              { airlineCode: 'EK', domesticTicket: 0, internationalTicket: 340 },
              { airlineCode: 'QR', domesticTicket: 0, internationalTicket: 275 },
              { airlineCode: 'TK', domesticTicket: 0, internationalTicket: 190 },
              { airlineCode: '6E', domesticTicket: 310, internationalTicket: 60 },
              { airlineCode: 'AI', domesticTicket: 140, internationalTicket: 115 }
            ]}
          />
        </Col>
      </Row>

      {/* Row 4: Wide sales conversion area chart */}
      <Row className="g-3 mb-3">
        <Col xs={12}>
          <div style={{ backgroundColor: '#fff' }} className="p-3">
            <SalesConversion />
          </div>
        </Col>
      </Row>

      {/* {!isOpen && (
        <div className={styles.chatButton} onClick={() => setIsOpen(!isOpen)}>
          💬
        </div>
      )}

      {isOpen && (
        <div className={styles.container}>
          <div className={styles.chatCard}>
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

            <div style={styles.quickActions}>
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
            </div>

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
      )} */}
    </>
  );
};

export default HomePage;

