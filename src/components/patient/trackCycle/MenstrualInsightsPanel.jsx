import React from 'react';
import {
  Activity,
  Check,
  CheckSquare,
  Droplets,
  GlassWater,
  HeartHandshake,
  Sparkles,
} from 'lucide-react';
import {
  FLOW_META,
  PREP_CHECKLIST_ITEMS,
  formatCompactDate,
  getPainMeta,
} from '../../../utils/cycleTracker';

export default function MenstrualInsightsPanel({
  analysis,
  prepChecklist = {},
  onTogglePrepItem,
}) {
  const { insightsSummary } = analysis;
  const hasFlowData = insightsSummary.totalFlowLogs > 0;
  const hasSymptoms = insightsSummary.topSymptoms.length > 0;
  const maxSymCount = hasSymptoms ? insightsSummary.topSymptoms[0].count : 1;

  const isPeriodSoonOrActive =
    Boolean(analysis.activePeriod) ||
    (typeof analysis.daysUntilNextPeriod === 'number' &&
      analysis.daysUntilNextPeriod >= 0 &&
      analysis.daysUntilNextPeriod <= 7);

  const completedPrepCount = PREP_CHECKLIST_ITEMS.filter((i) => prepChecklist[i.id]).length;

  // Build proportional period timeline capsules (up to 4 logged + 1 estimate)
  const timelinePeriods = analysis.sortedPeriods.slice(-4);
  const maxDuration = Math.max(
    6,
    ...timelinePeriods.map((p) => p.duration),
    analysis.avgPeriodDuration || 5
  );

  // Pick a calm, contextual comfort tip
  let comfortTip = {
    title: 'Keep Logging Simply',
    text: 'Even a quick flow or pain score helps you notice what makes each period more comfortable.',
  };
  if (analysis.activePeriod) {
    if (insightsSummary.heavyFlowDays > 0 && analysis.activePeriod.peakFlow === 'Heavy') {
      comfortTip = {
        title: 'Heavy Flow Support',
        text: 'Prioritize water, iron-rich foods (dal, spinach, dates), and gentle rest today. Mention persistent heavy flow or clotting to your doctor.',
      };
    } else {
      comfortTip = {
        title: 'Gentle Comfort During Your Period',
        text: 'A warm compress, herbal tea, light stretching, and steady hydration can help ease discomfort.',
      };
    }
  } else if (isPeriodSoonOrActive) {
    comfortTip = {
      title: `Estimated in ${analysis.daysUntilNextPeriod} day${analysis.daysUntilNextPeriod === 1 ? '' : 's'}`,
      text: 'Your next estimated window is approaching — prepping essentials ahead of time makes things stress-free.',
    };
  }

  return (
    <section className="mp-insights-section" aria-label="Menstrual Insights and Prep">
      {/* Row 1: Period Timeline Strip + Flow Breakdown */}
      <div className="mp-insights-grid">
        {/* Recent Period Durations Timeline */}
        <div className="card mp-insight-card">
          <div className="mp-insight-card-head">
            <div>
              <h4 className="mp-insight-title">Recent Period Durations</h4>
              <p className="mp-insight-sub">Visual comparison of your logged periods</p>
            </div>
            <span className="mp-insight-icon rose">
              <Sparkles size={16} />
            </span>
          </div>

          {!analysis.hasData ? (
            <div className="mp-insight-empty">
              Log your first period above to compare durations and see your upcoming estimate.
            </div>
          ) : (
            <div className="mp-duration-bars">
              {timelinePeriods.map((period) => {
                const widthPct = Math.max(18, Math.round((period.duration / maxDuration) * 100));
                const flowColor = period.peakFlow
                  ? FLOW_META[period.peakFlow]?.color
                  : '#e05c97';
                return (
                  <div key={period.id} className="mp-duration-row">
                    <span className="mp-duration-date">
                      {formatCompactDate(period.startDate)}
                    </span>
                    <div className="mp-duration-track">
                      <div
                        className="mp-duration-fill"
                        style={{
                          width: `${widthPct}%`,
                          background: `linear-gradient(90deg, #f39cc2 0%, ${flowColor} 100%)`,
                        }}
                      />
                    </div>
                    <span className="mp-duration-val">{period.duration}d</span>
                  </div>
                );
              })}

              {analysis.estimatedNextPeriod && (
                <div className="mp-duration-row estimate">
                  <span className="mp-duration-date">
                    Est. {formatCompactDate(analysis.estimatedNextPeriod.startDate)}
                  </span>
                  <div className="mp-duration-track">
                    <div
                      className="mp-duration-fill dashed"
                      style={{
                        width: `${Math.max(
                          18,
                          Math.round(((analysis.avgPeriodDuration || 5) / maxDuration) * 100)
                        )}%`,
                      }}
                    />
                  </div>
                  <span className="mp-duration-val est">
                    ~{analysis.avgPeriodDuration || 5}d
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Flow Pattern Breakdown */}
        <div className="card mp-insight-card">
          <div className="mp-insight-card-head">
            <div>
              <h4 className="mp-insight-title">Flow Intensity Pattern</h4>
              <p className="mp-insight-sub">Breakdown across all logged flow days</p>
            </div>
            <span className="mp-insight-icon blush">
              <Droplets size={16} />
            </span>
          </div>

          {!hasFlowData ? (
            <div className="mp-insight-empty">
              Select Spotting, Light, Medium, or Heavy in the <strong>Flow</strong> tab to build
              your flow pattern.
            </div>
          ) : (
            <div className="mp-flow-breakdown">
              <div className="mp-stacked-bar" role="img" aria-label="Flow intensity distribution">
                {insightsSummary.flowStats
                  .filter((f) => f.count > 0)
                  .map((f) => (
                    <div
                      key={f.level}
                      className="mp-stacked-seg"
                      style={{
                        width: `${f.pct}%`,
                        backgroundColor: f.color,
                      }}
                      title={`${f.level}: ${f.count} day(s) (${f.pct}%)`}
                    />
                  ))}
              </div>

              <div className="mp-flow-stat-list">
                {insightsSummary.flowStats.map((f) => (
                  <div key={f.level} className="mp-flow-stat-item">
                    <span className="mp-flow-stat-dot" style={{ backgroundColor: f.color }} />
                    <span className="mp-flow-stat-name">{f.label}</span>
                    <span className="mp-flow-stat-count">
                      {f.count}d ({f.pct}%)
                    </span>
                  </div>
                ))}
              </div>

              {(insightsSummary.clotsDays > 0 || insightsSummary.avgWaterGlasses !== null) && (
                <div className="mp-micro-stats">
                  {insightsSummary.clotsDays > 0 && (
                    <span className="mp-micro-pill alert">
                      Clotting noted: {insightsSummary.clotsDays}d
                    </span>
                  )}
                  {insightsSummary.avgWaterGlasses !== null && (
                    <span className="mp-micro-pill water">
                      <GlassWater size={12} /> Avg {insightsSummary.avgWaterGlasses} glasses/day
                    </span>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Top Symptoms + Period Prep & Comfort Card */}
      <div className="mp-insights-grid">
        {/* Top Symptoms */}
        <div className="card mp-insight-card">
          <div className="mp-insight-card-head">
            <div>
              <h4 className="mp-insight-title">Most Common Symptoms</h4>
              <p className="mp-insight-sub">Patterns spotted from your daily check-ins</p>
            </div>
            <span className="mp-insight-icon purple">
              <Activity size={16} />
            </span>
          </div>

          {!hasSymptoms ? (
            <div className="mp-insight-empty">
              Log your daily symptoms to see your most frequent ones and average pain score.
            </div>
          ) : (
            <div className="mp-symptom-meters">
              {insightsSummary.topSymptoms.map((item) => (
                <div key={item.name} className="mp-meter-row">
                  <div className="mp-meter-label-row">
                    <span>{item.name}</span>
                    <span className="mp-meter-meta">
                      {item.count} day{item.count === 1 ? '' : 's'}
                      {item.severeCount > 0 ? ` • ${item.severeCount} severe` : ''}
                    </span>
                  </div>
                  <div className="mp-meter-track">
                    <div
                      className="mp-meter-fill"
                      style={{ width: `${Math.round((item.count / maxSymCount) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}

              {insightsSummary.avgPainLevel !== null && (
                <div className="mp-pain-summary-row">
                  <span>Average pain score</span>
                  <span
                    className="mp-pain-badge"
                    style={{
                      backgroundColor: getPainMeta(insightsSummary.avgPainLevel).bg,
                      color: getPainMeta(insightsSummary.avgPainLevel).color,
                    }}
                  >
                    {insightsSummary.avgPainLevel}/10 (peak {insightsSummary.maxPainLevel}/10)
                  </span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Period Prep Checklist & Comfort Card */}
        <div className="card mp-insight-card mp-prep-card">
          <div className="mp-insight-card-head">
            <div>
              <h4 className="mp-insight-title">
                {isPeriodSoonOrActive ? 'Period Prep Checklist' : 'Comfort & Self-Care'}
              </h4>
              <p className="mp-insight-sub">
                {completedPrepCount}/{PREP_CHECKLIST_ITEMS.length} essentials ready
              </p>
            </div>
            <span className="mp-insight-icon mint">
              {isPeriodSoonOrActive ? <CheckSquare size={16} /> : <HeartHandshake size={16} />}
            </span>
          </div>

          <div className="mp-comfort-callout">
            <strong>{comfortTip.title}</strong>
            <p>{comfortTip.text}</p>
          </div>

          <ul className="mp-prep-list">
            {PREP_CHECKLIST_ITEMS.map((item) => {
              const checked = Boolean(prepChecklist[item.id]);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={`mp-prep-item ${checked ? 'checked' : ''}`}
                    onClick={() => onTogglePrepItem?.(item.id)}
                    aria-pressed={checked}
                  >
                    <span className="mp-prep-check">
                      {checked && <Check size={12} />}
                    </span>
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
