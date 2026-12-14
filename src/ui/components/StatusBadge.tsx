import React from 'react';
import { useI18n } from '../i18n.js';
import type { EffectiveStatus, FreshnessLevel, MiniWaveSummary, StatusCounts } from '../types.js';

const STATUS_ICONS: Record<EffectiveStatus, string> = {
  closed: '✓',
  in_progress: '◐',
  ready: '○',
  blocked: '●',
  deferred: '❄',
};

export function statusIcon(status: EffectiveStatus): string {
  return STATUS_ICONS[status] ?? '○';
}

export const StatusBadge: React.FC<{
  status: EffectiveStatus;
  compact?: boolean;
  stale?: boolean;
  isEpic?: boolean;
}> = ({ status, compact, stale, isEpic }) => {
  const { t, statusLabel } = useI18n();
  const icon = statusIcon(status);
  const label = statusLabel(status, isEpic);
  return (
    <span
      className={`br-badge br-status-${status} ${stale ? 'is-stale' : ''}`}
      title={t.statusTooltip(status, stale, isEpic)}
    >
      {status === 'in_progress' ? (
        <span className={stale ? 'br-stale-dot' : 'br-pulse-dot'} />
      ) : (
        <span>{icon}</span>
      )}
      {!compact && <span>{stale && status === 'in_progress' ? t.statusStale : label}</span>}
    </span>
  );
};

export const FreshnessBadge: React.FC<{
  freshness: FreshnessLevel;
  ageHours: number;
  isStaleInProgress?: boolean;
}> = ({ freshness, ageHours, isStaleInProgress }) => {
  const { t, formatAge } = useI18n();
  if (ageHours >= 9000) return null;
  const age = formatAge(ageHours);
  if (freshness === 'hot') {
    return (
      <span className="br-pill br-pill-hot" title={t.freshnessUpdatedAgo(age)}>
        🔥 {age}
      </span>
    );
  }
  if (freshness === 'recent') {
    return (
      <span className="br-pill br-pill-accent" title={t.freshnessUpdatedAgo(age)}>
        {age}
      </span>
    );
  }
  if (isStaleInProgress) {
    return (
      <span className="br-pill br-pill-stale" title={t.freshnessStaleFor(age)}>
        ⏳ {age}
      </span>
    );
  }
  return (
    <span className="br-pill" title={t.freshnessLastActivity(age)}>
      {age}
    </span>
  );
};

export const PriorityPill: React.FC<{ priority: number }> = ({ priority }) => {
  const { t } = useI18n();
  const p = Number.isFinite(priority) ? priority : 2;
  const cls = p === 0 ? 'br-prio br-prio-0' : p === 1 ? 'br-prio br-prio-1' : 'br-prio';
  return (
    <span className={cls} title={t.priorityTooltip(p)}>
      P{p}
    </span>
  );
};

export const ProgressBar: React.FC<{ counts: StatusCounts; showLegend?: boolean }> = ({
  counts,
  showLegend = true,
}) => {
  const { t } = useI18n();
  const total = Math.max(counts.total, 1);
  const pct = (n: number) => `${(n / total) * 100}%`;

  return (
    <div className="br-prog-wrap">
      <div className="br-prog-bar" title={t.progressTitle(counts.closed, counts.total)}>
        {counts.closed > 0 && (
          <div className="br-prog-seg-closed" style={{ width: pct(counts.closed) }} />
        )}
        {counts.inProgress > 0 && (
          <div className="br-prog-seg-progress" style={{ width: pct(counts.inProgress) }} />
        )}
        {counts.ready > 0 && (
          <div className="br-prog-seg-ready" style={{ width: pct(counts.ready) }} />
        )}
        {counts.blocked > 0 && (
          <div className="br-prog-seg-blocked" style={{ width: pct(counts.blocked) }} />
        )}
        {counts.deferred > 0 && (
          <div className="br-prog-seg-deferred" style={{ width: pct(counts.deferred) }} />
        )}
      </div>
      {showLegend && (
        <div className="br-prog-legend">
          <span title={t.progressPctTooltip(counts.completionPct, counts.closed, counts.total)}>
            <strong>{counts.completionPct}%</strong> ({counts.closed}/{counts.total})
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            {counts.inProgress > 0 && (
              <span title={t.legendInProgressTooltip(counts.inProgress)}>
                ◐ {counts.inProgress}
              </span>
            )}
            {counts.ready > 0 && (
              <span title={t.legendReadyTooltip(counts.ready)}>○ {counts.ready}</span>
            )}
            {counts.blocked > 0 && (
              <span title={t.legendBlockedTooltip(counts.blocked)}>● {counts.blocked}</span>
            )}
          </span>
        </div>
      )}
    </div>
  );
};

export const MiniWaveSparkline: React.FC<{ waves: MiniWaveSummary[] }> = ({ waves }) => {
  const { t } = useI18n();
  if (!waves || waves.length === 0) return null;

  return (
    <div className="br-mini-waves" title={t.miniWaveTitle}>
      {waves.map((w) => {
        const pips: string[] = [];
        for (let i = 0; i < Math.min(w.closed, 4); i++) pips.push('var(--br-closed)');
        for (let i = 0; i < Math.min(w.inProgress, 4); i++) pips.push('var(--br-progress)');
        for (let i = 0; i < Math.min(w.ready, 4); i++) pips.push('var(--br-ready)');
        for (let i = 0; i < Math.min(w.blocked, 4); i++) pips.push('var(--br-blocked)');
        const displayPips = pips.slice(0, 4);
        return (
          <div
            key={w.wave}
            className="br-mini-wave-col"
            title={t.miniWaveColTooltip(w.wave + 1, w.closed, w.inProgress, w.ready, w.blocked)}
          >
            {displayPips.map((color, idx) => (
              <div key={idx} className="br-mini-wave-pip" style={{ background: color }} />
            ))}
          </div>
        );
      })}
    </div>
  );
};
