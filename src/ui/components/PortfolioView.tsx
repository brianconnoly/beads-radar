import React, { useMemo, useState } from 'react';
import { useI18n } from '../i18n.js';
import type { PortfolioEpicCard, PortfolioSummary } from '../types.js';
import { CopyCommandBox } from './SetupViews.js';
import {
  FreshnessBadge,
  MiniWaveSparkline,
  PriorityPill,
  ProgressBar,
  StatusBadge,
} from './StatusBadge.js';

interface PortfolioViewProps {
  portfolio: PortfolioSummary;
  includeClosed: boolean;
  canMessage?: boolean;
  onToggleIncludeClosed: (next: boolean) => void;
  onOpenEpic: (epicId: string, focusIssueId?: string) => void;
  onAskAgent?: (prompt: string) => void;
}

type FilterMode = 'live_only' | 'all_open' | 'active_only' | 'with_closed';

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  portfolio,
  includeClosed,
  canMessage,
  onToggleIncludeClosed,
  onOpenEpic,
  onAskAgent,
}) => {
  const { t, formatShortTime } = useI18n();
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>(
    includeClosed ? 'with_closed' : 'all_open',
  );
  const [prioFilter, setPrioFilter] = useState<string>('all');
  const liveStreamsCount = useMemo(
    () => portfolio.activeStreams.filter((s) => !s.isStale).length,
    [portfolio.activeStreams],
  );
  const [onlyLiveStreams, setOnlyLiveStreams] = useState<boolean>(liveStreamsCount > 0);

  const handleFilterChange = (next: FilterMode) => {
    setFilterMode(next);
    if (next === 'with_closed' && !includeClosed) {
      onToggleIncludeClosed(true);
    } else if (next !== 'with_closed' && includeClosed) {
      onToggleIncludeClosed(false);
    }
  };

  const filteredEpics = useMemo(() => {
    const q = search.trim().toLowerCase();
    return portfolio.epics.filter((epic: PortfolioEpicCard) => {
      if (filterMode === 'live_only') {
        if (epic.status === 'closed') return false;
        if (epic.liveInProgress7d === 0 && epic.closedLast7d === 0) return false;
      } else if (filterMode === 'active_only') {
        if (epic.activeParallelCount === 0 && epic.status !== 'in_progress') return false;
      } else if (filterMode === 'all_open') {
        if (epic.status === 'closed') return false;
      }

      if (prioFilter !== 'all' && String(epic.priority) !== prioFilter) {
        return false;
      }

      if (q) {
        const hay = `${epic.id} ${epic.title} ${epic.labels.join(' ')} ${epic.assignees.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [portfolio.epics, filterMode, prioFilter, search]);

  const { kpis, activeStreams } = portfolio;
  const visibleStreams = useMemo(
    () => (onlyLiveStreams && liveStreamsCount > 0 ? activeStreams.filter((s) => !s.isStale) : activeStreams),
    [activeStreams, onlyLiveStreams, liveStreamsCount],
  );
  const overallPct =
    kpis.totalIssues > 0 ? Math.round((kpis.totalClosed / kpis.totalIssues) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Bird's-eye KPIs */}
      <div className="br-kpi-grid">
        <div className="br-kpi" title={t.kpiOpenEpicsTooltip}>
          <span className="br-kpi-label">{t.kpiOpenEpics}</span>
          <span className="br-kpi-value">{kpis.totalOpenEpics}</span>
          <span className="br-kpi-sub">{t.kpiWithActivity(kpis.activeEpics)}</span>
        </div>
        <div className="br-kpi" title={t.kpiLiveInProgressTooltip}>
          <span className="br-kpi-label">{t.kpiLiveInProgress}</span>
          <span className="br-kpi-value" style={{ color: 'var(--br-progress)' }}>
            {kpis.liveInProgress7d}
          </span>
          <span className="br-kpi-sub">
            {t.kpiLiveSub(kpis.liveInProgress24h, kpis.staleInProgress)}
          </span>
        </div>
        <div className="br-kpi" title={t.kpiVelocity7dTooltip}>
          <span className="br-kpi-label">{t.kpiVelocity7d}</span>
          <span className="br-kpi-value" style={{ color: 'var(--br-closed)' }}>
            +{kpis.closedLast7d} ✓
          </span>
          <span className="br-kpi-sub">{t.kpiClosed24h(kpis.closedLast24h)}</span>
        </div>
        <div className="br-kpi" title={t.kpiReadyToStartTooltip}>
          <span className="br-kpi-label">{t.kpiReadyToStart}</span>
          <span className="br-kpi-value" style={{ color: 'var(--br-ready)' }}>
            {kpis.totalReady}
          </span>
          <span className="br-kpi-sub">{t.kpiBlockedSub(kpis.totalBlocked)}</span>
        </div>
        <div className="br-kpi" title={t.kpiOverallProgressTooltip}>
          <span className="br-kpi-label">{t.kpiOverallProgress}</span>
          <span className="br-kpi-value" style={{ color: 'var(--br-closed)' }}>
            {overallPct}%
          </span>
          <span className="br-kpi-sub">
            {t.kpiTasksCount(kpis.totalClosed, kpis.totalIssues)}
          </span>
        </div>
      </div>

      {/* Live Parallel Active Strip */}
      {activeStreams.length > 0 && (
        <div className="br-section">
          <div className="br-section-head">
            <div className="br-section-title">
              <span className="br-pulse-dot" />
              <span>{t.liveParallelTitle}</span>
              <span className="br-pill">{visibleStreams.length}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              {liveStreamsCount > 0 && (
                <div className="br-seg">
                  <button
                    type="button"
                    className={`br-seg-btn ${onlyLiveStreams ? 'active' : ''}`}
                    onClick={() => setOnlyLiveStreams(true)}
                    title={t.streamsLiveTooltip}
                  >
                    {t.streamsLiveBtn(liveStreamsCount)}
                  </button>
                  <button
                    type="button"
                    className={`br-seg-btn ${!onlyLiveStreams ? 'active' : ''}`}
                    onClick={() => setOnlyLiveStreams(false)}
                    title={t.streamsAllTooltip}
                  >
                    {t.streamsAllBtn(activeStreams.length)}
                  </button>
                </div>
              )}
              <span style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>
                {t.streamsHint}
              </span>
            </div>
          </div>
          <div className="br-stream-strip">
            {visibleStreams.map((stream) => (
              <button
                key={stream.id}
                type="button"
                className={`br-stream-chip ${stream.isStale ? 'is-stale' : ''}`}
                onClick={() => onOpenEpic(stream.epicId, stream.id)}
                title={`${stream.epicTitle}\n${stream.title}`}
              >
                <div className="br-stream-meta">
                  <span className="br-mono">{stream.id}</span>
                  <span>→</span>
                  <span className="br-mono">{stream.epicId}</span>
                  {stream.assignee && <span>· {stream.assignee}</span>}
                  <FreshnessBadge
                    freshness={stream.freshness}
                    ageHours={stream.ageHours}
                    isStaleInProgress={stream.isStale}
                  />
                  {stream.hasOpenBlockers && (
                    <span
                      className="br-pill br-pill-warn"
                      style={{ padding: '0 4px' }}
                      title={t.blockerTagTooltip}
                    >
                      {t.blockerTag}
                    </span>
                  )}
                </div>
                <div className="br-stream-title">{stream.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="br-filters">
        <input
          type="text"
          className="br-input"
          placeholder={t.searchEpicsPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="br-seg">
          <button
            type="button"
            className={`br-seg-btn ${filterMode === 'live_only' ? 'active' : ''}`}
            onClick={() => handleFilterChange('live_only')}
            title={t.filterLiveOnlyTooltip}
          >
            {t.filterLiveOnly}
          </button>
          <button
            type="button"
            className={`br-seg-btn ${filterMode === 'all_open' ? 'active' : ''}`}
            onClick={() => handleFilterChange('all_open')}
            title={t.filterAllOpenTooltip}
          >
            {t.filterAllOpen}
          </button>
          <button
            type="button"
            className={`br-seg-btn ${filterMode === 'active_only' ? 'active' : ''}`}
            onClick={() => handleFilterChange('active_only')}
            title={t.filterWithStaleTooltip}
          >
            {t.filterWithStale}
          </button>
          <button
            type="button"
            className={`br-seg-btn ${filterMode === 'with_closed' ? 'active' : ''}`}
            onClick={() => handleFilterChange('with_closed')}
            title={t.filterWithClosedTooltip}
          >
            {t.filterWithClosed}
          </button>
        </div>
        <select
          className="br-select"
          value={prioFilter}
          onChange={(e) => setPrioFilter(e.target.value)}
          aria-label={t.prioFilterAria}
        >
          <option value="all">{t.allPriorities}</option>
          <option value="0">P0</option>
          <option value="1">P1</option>
          <option value="2">P2</option>
          <option value="3">P3</option>
        </select>
      </div>

      {/* Epic Cards Grid */}
      {portfolio.epics.length === 0 ? (
        <div className="br-onboarding">
          <div className="br-onboarding-title">{t.noEpicsInRepoTitle}</div>
          <div className="br-onboarding-desc">{t.noEpicsInRepoDesc(kpis.totalIssues)}</div>
          <CopyCommandBox
            command='bd create --type=epic "My first epic"'
            caption={t.createFirstEpicLabel}
          />
          {canMessage && onAskAgent && kpis.totalIssues > 0 && (
            <div className="br-onboarding-actions">
              <button
                type="button"
                className="br-btn"
                onClick={() => onAskAgent(t.askAgentCreateEpicsPrompt)}
              >
                {t.askAgentCreateEpicsBtn}
              </button>
            </div>
          )}
        </div>
      ) : filteredEpics.length === 0 ? (
        <div className="br-empty">
          <div style={{ marginBottom: 10 }}>{t.noEpicsMatched}</div>
          <button
            type="button"
            className="br-btn"
            onClick={() => {
              setSearch('');
              setPrioFilter('all');
              handleFilterChange('all_open');
            }}
          >
            {t.resetFiltersBtn}
          </button>
        </div>
      ) : (
        <div className="br-epic-grid">
          {filteredEpics.map((epic) => (
            <div
              key={epic.id}
              className="br-epic-card"
              role="button"
              tabIndex={0}
              onClick={() => onOpenEpic(epic.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenEpic(epic.id);
                }
              }}
            >
              <div className="br-epic-card-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <PriorityPill priority={epic.priority} />
                  <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                    {epic.id}
                  </span>
                  {epic.parentEpicId && (
                    <span className="br-pill" title={t.subEpicTitle(epic.parentEpicId)}>
                      ↳ {epic.parentEpicId}
                    </span>
                  )}
                </div>
                <StatusBadge
                  status={
                    epic.effectiveStatus === 'ready' && epic.liveInProgress7d > 0
                      ? 'in_progress'
                      : epic.effectiveStatus
                  }
                  isEpic
                />
              </div>

              <div className="br-epic-title" title={epic.title}>
                {epic.title}
              </div>

              <ProgressBar counts={epic.counts} />

              {epic.miniWaves.length > 0 && <MiniWaveSparkline waves={epic.miniWaves} />}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {epic.closedLast7d > 0 && (
                  <span
                    className="br-pill br-pill-velocity"
                    title={t.closed7dTooltip(epic.closedLast7d, epic.closedLast24h)}
                  >
                    {t.closed7dPill(epic.closedLast7d)}
                  </span>
                )}
                {epic.liveInProgress7d > 0 && (
                  <span
                    className="br-pill br-pill-accent"
                    title={t.liveCountTooltip(epic.liveInProgress7d)}
                  >
                    {t.liveCountPill(epic.liveInProgress7d)}
                  </span>
                )}
                {epic.staleInProgress > 0 && (
                  <span
                    className="br-pill br-pill-stale"
                    title={t.staleCountTooltip(epic.staleInProgress)}
                  >
                    {t.staleCountPill(epic.staleInProgress)}
                  </span>
                )}
                {epic.readyParallelCount > 0 && (
                  <span
                    className="br-pill"
                    title={t.readyCountTooltip(epic.readyParallelCount)}
                  >
                    {t.readyCountPill(epic.readyParallelCount)}
                  </span>
                )}
                {epic.maxWaveWidth >= 2 && (
                  <span className="br-pill" title={t.maxWaveTitle}>
                    {t.maxWavePill(epic.maxWaveWidth)}
                  </span>
                )}
                {epic.syncGateCount > 0 && (
                  <span className="br-pill" title={t.syncGatesTitle}>
                    {t.syncGatesPill(epic.syncGateCount)}
                  </span>
                )}
              </div>

              {epic.activeItems.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    paddingTop: 6,
                    borderTop: '1px solid var(--br-border-soft)',
                  }}
                >
                  {epic.activeItems.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        fontSize: 11.5,
                      }}
                    >
                      <span
                        style={{
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          color: 'var(--br-text-muted)',
                        }}
                      >
                        <span
                          className="br-mono"
                          style={{ color: item.isStale ? 'var(--br-ready)' : 'var(--br-progress)' }}
                        >
                          {item.id}
                        </span>{' '}
                        {item.title}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <FreshnessBadge
                          freshness={item.freshness}
                          ageHours={item.ageHours}
                          isStaleInProgress={item.isStale}
                        />
                        {item.assignee && (
                          <span className="br-pill" style={{ fontSize: 10 }}>
                            {item.assignee}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: 11,
                  color: 'var(--br-text-faint)',
                  marginTop: 'auto',
                }}
              >
                <span>
                  {epic.assignees.length > 0 ? epic.assignees.slice(0, 3).join(', ') : t.unassigned}
                </span>
                <span title={t.updatedDateTooltip}>
                  {t.updatedPrefix(formatShortTime(epic.lastActivityAt))}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
