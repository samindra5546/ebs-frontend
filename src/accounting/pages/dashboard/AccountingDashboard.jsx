// --- third-party packages ---
import { useCallback, useEffect, useRef, useState } from 'react';
import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import { Col, Row } from 'react-bootstrap';
import {
  MdAccountBalanceWallet,
  MdArrowUpward,
  MdAttachMoney,
  MdDescription,
  MdSpaceDashboard,
  MdTrendingUp
} from 'react-icons/md';

// --- @accounting module ---
import { API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import { useDashboardSummary } from '@accounting/dashboard/api/useDashboardData';
import DashboardFilters from '@accounting/dashboard/components/DashboardFilters';
import {
  MetricCardSkeleton,
  UnpostedVoucherSkeleton
} from '@accounting/dashboard/components/DashboardSkeleton';
import ExpenseBreakdown from '@accounting/dashboard/components/ExpenseBreakdown';
import FinancialMetricCard from '@accounting/dashboard/components/FinancialMetricCard';
import ProfitLossSummary from '@accounting/dashboard/components/ProfitLossSummary';
import RevenueExpensesTrend from '@accounting/dashboard/components/RevenueExpensesTrend';
import UnpostedVoucherAlert from '@accounting/dashboard/components/UnpostedVoucherAlert';
import useGET from '@accounting/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@accounting/utils/breadcrumbText';

// --- other modules ---
import { AI_ACCOUNTING_BASE_URL } from '@/constants/ServerEndpoints';

const { MOTHER_MENU, DASHBOARD } = BREADCRUMB_TEXT.dashboard;

const METRIC_CONFIG = [
  {
    key: 'totalRevenue',
    icon: <MdAttachMoney />,
    iconBg: '#e8f5e9',
    iconColor: '#2ecc71',
    label: 'Total Revenue'
  },
  {
    key: 'totalExpense',
    icon: <MdArrowUpward />,
    iconBg: '#f5cece',
    iconColor: '#e84d4d',
    label: 'Total Expenses'
  },
  {
    key: 'netProfit',
    icon: <MdTrendingUp />,
    iconBg: '#f5f5f5',
    iconColor: '#495057',
    label: 'Net Profit'
  },
  {
    key: 'totalAssets',
    icon: <MdSpaceDashboard />,
    iconBg: '#ede7f6',
    iconColor: '#7c3aed',
    label: 'Change in Asset'
  },
  {
    key: 'totalLiabilities',
    icon: <MdDescription />,
    iconBg: '#fff3e0',
    iconColor: '#f39c12',
    label: 'Change in Liability'
  },
  {
    key: 'cashBalance',
    icon: <MdAccountBalanceWallet />,
    iconBg: '#e0f7fa',
    iconColor: '#00acc1',
    label: 'Cash and Cash Equivalent'
  }
];

const isDashboardQuery = (query) =>
  String(query?.queryKey?.[0] ?? '').includes('/Dashboard/');

// Was the app's root page (`/`) until 2026-10-27. It now lives at
// /accounting-dashboard behind its own menu permission; `/` is the landing
// page (src/common/pages/Home/HomePage.jsx).
const AccountingDashboard = () => {
  const [filters, setFilters] = useState(null);
  const { summary, isLoading: summaryLoading } = useDashboardSummary(filters);
  const {
    data: unpostedData,
    isFetching: unpostedLoading,
    isError: unpostedError
  } = useGET(API.DashboardUnpostedTransactionCount, null, true, true);
  const unpostedCount = unpostedData?.data?.count ?? 0;

  const queryClient = useQueryClient();
  const dashboardFetching = useIsFetching({ predicate: isDashboardQuery });

  const handleRefreshAll = useCallback(() => {
    queryClient.invalidateQueries({ predicate: isDashboardQuery });
  }, [queryClient]);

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
      <AccPageTitle motherMenu={MOTHER_MENU} activeMenu={DASHBOARD} />

      {/* <div id="general-homepage">
        <div id="general-homepage__background">
          <div id="general-homepage__background__content" />
        </div>
      </div> */}

      {unpostedLoading ? (
        <UnpostedVoucherSkeleton />
      ) : (
        <UnpostedVoucherAlert count={unpostedCount} isError={unpostedError} />
      )}

      <DashboardFilters
        onApply={setFilters}
        onRefresh={handleRefreshAll}
        isLoading={summaryLoading || dashboardFetching > 0}
      />

      {/* Financial metric cards */}
      <Row className="g-3 mb-3">
        {METRIC_CONFIG.map((cfg) => (
          <Col key={cfg.key} xs={12} sm={6} md={4} xl={2}>
            {summaryLoading ? (
              <MetricCardSkeleton />
            ) : (
              <FinancialMetricCard
                icon={cfg.icon}
                iconBg={cfg.iconBg}
                iconColor={cfg.iconColor}
                label={cfg.label}
                value={summary?.[cfg.key]?.value ?? null}
                subInfo={summary?.[cfg.key]?.subInfo ?? null}
                onClick={() => {}}
              />
            )}
          </Col>
        ))}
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

export default AccountingDashboard;
