// --- third-party packages ---
import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';

// --- local ---
import { monthlyActivity } from '../releaseModel';
import styles from '../releasedVersions.module.css';

const MONTHS = 6;
const MAX_TAGS_IN_TOOLTIP = 6;

const plural = (count) => `${count} ${count === 1 ? 'version' : 'versions'}`;

const ActivityTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;

  const bucket = payload[0].payload;
  const hidden = bucket.tags.length - MAX_TAGS_IN_TOOLTIP;

  return (
    <div className={styles.chartTooltip}>
      <strong>{bucket.fullLabel}</strong>
      <span>{plural(bucket.count)} tagged</span>
      {bucket.tags.slice(0, MAX_TAGS_IN_TOOLTIP).map((tag) => (
        <span key={tag} className={styles.chartTooltipTag}>
          {tag}
        </span>
      ))}
      {hidden > 0 && (
        <span className={styles.chartTooltipTag}>+{hidden} more</span>
      )}
    </div>
  );
};

/**
 * Versions tagged per month - the release cadence at a glance. One series, so
 * one colour and no legend; every colour comes from theme tokens through the
 * CSS module, since an SVG `fill` attribute cannot read a CSS variable.
 */
const ReleaseActivityChart = ({ releases }) => {
  const data = useMemo(() => monthlyActivity(releases, MONTHS), [releases]);
  const total = data.reduce((sum, bucket) => sum + bucket.count, 0);

  return (
    <section
      className={`${styles.panel} ${styles.chartPanel}`}
      data-testid="release-activity">
      <h2 className={styles.panelTitle}>Release activity</h2>
      <p className={styles.panelSubtitle}>
        Versions tagged per month, last {MONTHS} months · {plural(total)}
      </p>

      <div className={styles.activityChart} aria-hidden="true">
        <ResponsiveContainer width="100%" height={200}>
          <BarChart
            data={data}
            margin={{ top: 20, right: 8, bottom: 0, left: -16 }}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" axisLine={false} tickLine={false} />
            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              width={40}
            />
            <Tooltip
              content={<ActivityTooltip />}
              cursor={{ className: styles.chartCursor }}
            />
            <Bar
              dataKey="count"
              radius={[4, 4, 0, 0]}
              maxBarSize={36}
              isAnimationActive={false}>
              <LabelList
                dataKey="count"
                position="top"
                formatter={(value) => (value > 0 ? value : '')}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* The same numbers as a table, for screen readers. */}
      <table className="visually-hidden">
        <caption>Versions tagged per month</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Versions</th>
          </tr>
        </thead>
        <tbody>
          {data.map((bucket) => (
            <tr key={bucket.key}>
              <td>{bucket.fullLabel}</td>
              <td>{bucket.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default ReleaseActivityChart;
