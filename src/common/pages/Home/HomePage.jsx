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
import ProfitLossSummary from '../../../accounting/dashboard/components/ProfitLossSummary';
import FinancialMetricCard from '../../../accounting/dashboard/components/FinancialMetricCard';
import {
  MdAccountBalanceWallet,
  MdAttachMoney,
  MdDescription,
  MdSpaceDashboard,
  MdTrendingUp
} from 'react-icons/md';
import { TiArrowSortedUp } from 'react-icons/ti';
import SampleCharts from './SampleCharts';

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

      {/* Financial metric cards */}
      <Row className="g-3 mb-3">
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<MdAttachMoney />}
            iconBg="#e8f5e9"
            iconColor="#2ecc71"
            label="Total Revenue"
            value={1_234_567}
            subInfo={{
              type: 'trend',
              pct: 12.5,
              direction: 'up',
              compareLabel: 'vs Mar 2024'
            }}
            onClick={() => {}}
          />
        </Col>
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<TiArrowSortedUp />}
            iconBg="#f5f5f5"
            iconColor="#6c757d"
            label="Total Expenses"
            value={823_456}
            subInfo={{
              type: 'trend',
              pct: 8.3,
              direction: 'up',
              compareLabel: 'vs Mar 2024'
            }}
            onClick={() => {}}
          />
        </Col>
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<MdTrendingUp />}
            iconBg="#f5f5f5"
            iconColor="#495057"
            label="Net Profit"
            value={411_111}
            subInfo={{
              type: 'trend',
              pct: 18.7,
              direction: 'up',
              compareLabel: 'vs Mar 2024'
            }}
            onClick={() => {}}
          />
        </Col>
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<MdSpaceDashboard />}
            iconBg="#ede7f6"
            iconColor="#7c3aed"
            label="Change in Asset"
            value={5_678_910}
            subInfo={{
              type: 'breakdown',
              rows: [
                { label: 'Current', value: 2_145_320 },
                { label: 'Non Current', value: 3_533_590 }
              ]
            }}
            onClick={() => {}}
          />
        </Col>
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<MdDescription />}
            iconBg="#fff3e0"
            iconColor="#f39c12"
            label="Change in Liability"
            value={2_345_678}
            subInfo={{
              type: 'breakdown',
              rows: [
                { label: 'Current', value: 1_120_450 },
                { label: 'Non Current', value: 1_225_228 }
              ]
            }}
            onClick={() => {}}
          />
        </Col>
        <Col xs={12} sm={6} md={4} xl={2}>
          <FinancialMetricCard
            icon={<MdAccountBalanceWallet />}
            iconBg="#e0f7fa"
            iconColor="#00acc1"
            label="Cash and Cash Equivalent"
            value={1_234_567}
            subInfo={{
              type: 'breakdown',
              rows: [
                { label: 'Cash', value: 345_200 },
                { label: 'Bank', value: 889_367 }
              ]
            }}
            onClick={() => {}}
          />
        </Col>
      </Row>

      {/* Revenue vs Expenses trend | P&L Summary | Expense Breakdown */}
      <Row className="g-3 mb-3 align-items-stretch">
        <Col xs={12} lg={6}>
          <RevenueExpensesTrend />
        </Col>
        <Col xs={12} md={6} lg={3}>
          <ProfitLossSummary />
        </Col>
        <Col xs={12} md={6} lg={3}>
          <ExpenseBreakdown />
        </Col>
      </Row>

      {/* <SampleCharts /> */}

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

