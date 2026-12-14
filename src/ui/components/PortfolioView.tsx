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
  onOpenIssue: (issueId: string) => void;
  onAskAgent?: (prompt: string) => void;
}

type FilterMode = 'live_only' | 'all_open' | 'active_only' | 'with_closed';
type SectionView = 'all' | 'epics' | 'features';

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  portfolio,
  includeClosed,
  canMessage,
  onToggleIncludeClosed,
  onOpenEpic,
  onOpenIssue,
  onAskAgent,
}) => {
  const { t, formatShortTime } = useI18n();
  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>(
    includeClosed ? 'with_closed' : 'all_open',
  );
  const [prioFilter, setPrioFilter] = useState<string>('all');
  const [sectionView, setSectionView] = useState<SectionView>('all');
  const allFeatures = portfolio.features ?? [];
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

  const matchesFilters = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (card: PortfolioEpicCard): boolean => {
      if (filterMode === 'live_only') {
        if (card.status === 'closed') return false;
        if (card.liveInProgress7d === 0 && card.closedLast7d === 0) return false;
      } else if (filterMode === 'active_only') {
        if (card.activeParallelCount === 0 && card.status !== 'in_progress') return false;
      } else if (filterMode === 'all_open') {
        if (card.status === 'closed') return false;
      }

      if (prioFilter !== 'all' && String(card.priority) !== prioFilter) {
        return false;
      }

      if (q) {
        const hay = `${card.id} ${card.title} ${card.labels.join(' ')} ${card.assignees.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };
  }, [filterMode, prioFilter, search]);

  const filteredEpics = useMemo(
    () => portfolio.epics.filter(matchesFilters),
    [portfolio.epics, matchesFilters],
  );

  const filteredFeatures = useMemo(
    () => allFeatures.filter(matchesFilters),
    [allFeatures, matchesFilters],
  );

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
          <span className="br-kpi-sub">
            {t.kpiWithActivity(kpis.activeEpics)}
            {(kpis.totalOpenFeatures ?? 0) > 0
              ? ` ${t.kpiOpenFeaturesSub(kpis.totalOpenFeatures)}`
              : ''}
          </span>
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
                onClick={() =>
                  stream.isStandaloneLeaf
                    ? onOpenIssue(stream.id)
                    : onOpenEpic(stream.epicId, stream.id)
                }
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
        {allFeatures.length > 0 && (
          <div className="br-seg">
            <button
              type="button"
              className={`br-seg-btn ${sectionView === 'all' ? 'active' : ''}`}
              onClick={() => setSectionView('all')}
            >
              {t.sectionTabAll(filteredEpics.length + filteredFeatures.length)}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${sectionView === 'epics' ? 'active' : ''}`}
              onClick={() => setSectionView('epics')}
            >
              {t.sectionTabEpics(filteredEpics.length)}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${sectionView === 'features' ? 'active' : ''}`}
              onClick={() => setSectionView('features')}
            >
              {t.sectionTabFeatures(filteredFeatures.length)}
            </button>
          </div>
        )}
      </div>

      {/* Epic & Feature Cards Grid */}
      {portfolio.epics.length === 0 && allFeatures.length === 0 ? (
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
      ) : (() => {
        const showEpics =
          allFeatures.length === 0
            ? filteredEpics.length > 0
            : (sectionView === 'all' || sectionView === 'epics') && filteredEpics.length > 0;
        const showFeatures =
          allFeatures.length > 0 &&
          (sectionView === 'all' || sectionView === 'features') &&
          filteredFeatures.length > 0;

        if (!showEpics && !showFeatures) {
          return (
            <div className="br-empty">
              <div style={{ marginBottom: 10 }}>{t.noEpicsMatched}</div>
              <button
                type="button"
                className="br-btn"
                onClick={() => {
                  setSearch('');
                  setPrioFilter('all');
                  setSectionView('all');
                  handleFilterChange('all_open');
                }}
              >
                {t.resetFiltersBtn}
              </button>
            </div>
          );
        }

        const renderCard = (card: PortfolioEpicCard) => {
          const isFeature = card.issueType === 'feature';
          const isLeafFeature = isFeature && card.counts.total === 0;
          const handleOpenCard = () => {
            if (isLeafFeature) {
              onOpenIssue(card.id);
            } else {
              onOpenEpic(card.id);
            }
          };

          return (
            <div
              key={card.id}
              className={`br-epic-card ${isLeafFeature ? 'is-feature-leaf' : ''}`}
              role="button"
              tabIndex={0}
              title={isLeafFeature ? t.standaloneFeatureHint : undefined}
              onClick={handleOpenCard}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenCard();
                }
              }}
            >
              <div className="br-epic-card-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <PriorityPill priority={card.priority} />
                  <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                    {card.id}
                  </span>
                  {isFeature ? (
                    <span className="br-pill br-pill-feature">{t.featureBadge}</span>
                  ) : (
                    card.parentEpicId && (
                      <span className="br-pill" title={t.subEpicTitle(card.parentEpicId)}>
                        ↳ {card.parentEpicId}
                      </span>
                    )
                  )}
                </div>
                <StatusBadge
                  status={
                    !isLeafFeature && card.effectiveStatus === 'ready' && card.liveInProgress7d > 0
                      ? 'in_progress'
                      : card.effectiveStatus
                  }
                  isEpic={!isLeafFeature}
                />
              </div>

              <div className="br-epic-title" title={card.title}>
                {card.title}
              </div>

              {!isLeafFeature && <ProgressBar counts={card.counts} />}

              {!isLeafFeature && card.miniWaves.length > 0 && (
                <MiniWaveSparkline waves={card.miniWaves} />
              )}

              {isLeafFeature ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {card.labels.slice(0, 3).map((lbl) => (
                    <span key={lbl} className="br-pill">
                      {lbl}
                    </span>
                  ))}
                  {card.closedLast7d > 0 && (
                    <span
                      className="br-pill br-pill-velocity"
                      title={t.closed7dTooltip(card.closedLast7d, card.closedLast24h)}
                    >
                      {t.closed7dPill(card.closedLast7d)}
                    </span>
                  )}
                  {card.liveInProgress7d > 0 && (
                    <span
                      className="br-pill br-pill-accent"
                      title={t.liveCountTooltip(card.liveInProgress7d)}
                    >
                      {t.liveCountPill(card.liveInProgress7d)}
                    </span>
                  )}
                  {card.staleInProgress > 0 && (
                    <span
                      className="br-pill br-pill-stale"
                      title={t.staleCountTooltip(card.staleInProgress)}
                    >
                      {t.staleCountPill(card.staleInProgress)}
                    </span>
                  )}
                  <span style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>
                    {t.standaloneFeatureHint}
                  </span>
                </div>
              ) : (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {card.closedLast7d > 0 && (
                    <span
                      className="br-pill br-pill-velocity"
                      title={t.closed7dTooltip(card.closedLast7d, card.closedLast24h)}
                    >
                      {t.closed7dPill(card.closedLast7d)}
                    </span>
                  )}
                  {card.liveInProgress7d > 0 && (
                    <span
                      className="br-pill br-pill-accent"
                      title={t.liveCountTooltip(card.liveInProgress7d)}
                    >
                      {t.liveCountPill(card.liveInProgress7d)}
                    </span>
                  )}
                  {card.staleInProgress > 0 && (
                    <span
                      className="br-pill br-pill-stale"
                      title={t.staleCountTooltip(card.staleInProgress)}
                    >
                      {t.staleCountPill(card.staleInProgress)}
                    </span>
                  )}
                  {card.readyParallelCount > 0 && (
                    <span
                      className="br-pill"
                      title={t.readyCountTooltip(card.readyParallelCount)}
                    >
                      {t.readyCountPill(card.readyParallelCount)}
                    </span>
                  )}
                  {card.maxWaveWidth >= 2 && (
                    <span className="br-pill" title={t.maxWaveTitle}>
                      {t.maxWavePill(card.maxWaveWidth)}
                    </span>
                  )}
                  {card.syncGateCount > 0 && (
                    <span className="br-pill" title={t.syncGatesTitle}>
                      {t.syncGatesPill(card.syncGateCount)}
                    </span>
                  )}
                </div>
              )}

              {!isLeafFeature && card.activeItems.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    paddingTop: 6,
                    borderTop: '1px solid var(--br-border-soft)',
                  }}
                >
                  {card.activeItems.slice(0, 2).map((item) => (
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
                  {card.assignees.length > 0 ? card.assignees.slice(0, 3).join(', ') : t.unassigned}
                </span>
                <span title={t.updatedDateTooltip}>
                  {t.updatedPrefix(formatShortTime(card.lastActivityAt))}
                </span>
              </div>
            </div>
          );
        };

        if (allFeatures.length === 0) {
          return <div className="br-epic-grid">{filteredEpics.map(renderCard)}</div>;
        }

        return (
          <>
            {showEpics && (
              <div className="br-portfolio-group">
                <div className="br-portfolio-group-head">
                  <span>{t.epicsSectionTitle}</span>
                  <span className="br-pill">{filteredEpics.length}</span>
                </div>
                <div className="br-epic-grid">{filteredEpics.map(renderCard)}</div>
              </div>
            )}
            {showFeatures && (
              <div className="br-portfolio-group">
                <div className="br-portfolio-group-head">
                  <span>{t.featuresSectionTitle}</span>
                  <span className="br-pill">{filteredFeatures.length}</span>
                </div>
                <div className="br-epic-grid">{filteredFeatures.map(renderCard)}</div>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
};
