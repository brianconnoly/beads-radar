import React, { useMemo, useState } from 'react';
import { useI18n } from '../i18n.js';
import {
  buildEpicHierarchy,
  classifyEpicSizeTier,
  hasActiveFocusSubtree,
  hasBlockedTasks,
  isAlmostDoneCard,
  type EpicTreeNode,
} from '../portfolioLayout.js';
import type { PortfolioEpicCard, PortfolioSummary } from '../types.js';
import { ActiveStreamsTree } from './ActiveStreamsTree.js';
import { PortfolioTable } from './PortfolioTable.js';
import { PortfolioTreemap } from './PortfolioTreemap.js';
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
  initialViewMode?: 'cards' | 'treemap' | 'table';
  onToggleIncludeClosed: (next: boolean) => void;
  onOpenEpic: (epicId: string, focusIssueId?: string) => void;
  onOpenIssue: (issueId: string) => void;
  onAskAgent?: (prompt: string) => void;
}

type FilterMode = 'live_only' | 'all_open' | 'active_only' | 'with_closed';
type SectionView = 'all' | 'epics' | 'features';
type PortfolioViewMode = 'cards' | 'treemap' | 'table';
type HierarchyMode = 'tree' | 'flat';

function collectNestedSubEpics(children: EpicTreeNode[], depth = 0): Array<{ node: EpicTreeNode; depth: number }> {
  const out: Array<{ node: EpicTreeNode; depth: number }> = [];
  for (const child of children) {
    out.push({ node: child, depth });
    if (child.children.length > 0) {
      out.push(...collectNestedSubEpics(child.children, depth + 1));
    }
  }
  return out;
}

export const PortfolioView: React.FC<PortfolioViewProps> = ({
  portfolio,
  includeClosed,
  canMessage,
  initialViewMode,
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
  const [viewMode, setViewMode] = useState<PortfolioViewMode>(initialViewMode ?? 'cards');
  const [hierarchyMode, setHierarchyMode] = useState<HierarchyMode>('tree');
  const [almostDoneOnly, setAlmostDoneOnly] = useState(false);
  const [blockedOnly, setBlockedOnly] = useState(false);
  const [queueCollapsed, setQueueCollapsed] = useState(false);

  const allFeatures = portfolio.features ?? [];
  const liveStreamsCount = useMemo(
    () => portfolio.activeStreams.filter((s) => !s.isStale).length,
    [portfolio.activeStreams],
  );
  const [onlyLiveStreams, setOnlyLiveStreams] = useState<boolean>(liveStreamsCount > 0);

  const hasSubEpics = useMemo(() => {
    const epicIds = new Set(portfolio.epics.map((e) => e.id));
    return portfolio.epics.some((e) => Boolean(e.parentEpicId && epicIds.has(e.parentEpicId)));
  }, [portfolio.epics]);

  const { almostDoneCount, blockedCardsCount } = useMemo(() => {
    const base = [...portfolio.epics, ...allFeatures].filter((c) =>
      filterMode === 'with_closed' ? true : c.status !== 'closed',
    );
    return {
      almostDoneCount: base.filter(isAlmostDoneCard).length,
      blockedCardsCount: base.filter(hasBlockedTasks).length,
    };
  }, [portfolio.epics, allFeatures, filterMode]);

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

      if (almostDoneOnly && !isAlmostDoneCard(card)) return false;
      if (blockedOnly && !hasBlockedTasks(card)) return false;

      if (prioFilter !== 'all' && String(card.priority) !== prioFilter) {
        return false;
      }

      if (q) {
        const hay = `${card.id} ${card.title} ${card.labels.join(' ')} ${card.assignees.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    };
  }, [filterMode, almostDoneOnly, blockedOnly, prioFilter, search]);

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
          <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
            <span className="br-kpi-value" style={{ color: 'var(--br-closed)' }}>
              +{kpis.closedLast7d} ✓
            </span>
            {(() => {
              const vel = kpis.velocityDaily14d ?? [];
              const maxVel = Math.max(1, ...vel);
              if (vel.length === 0) return null;
              return (
                <div className="br-vel-spark">
                  {vel.map((cnt, idx) => {
                    const daysAgo = vel.length - 1 - idx;
                    const h = cnt > 0 ? Math.max(3, Math.round((cnt / maxVel) * 20)) : 2;
                    return (
                      <span
                        key={idx}
                        className={`br-vel-bar ${cnt === 0 ? 'empty' : ''}`}
                        style={{ height: h }}
                        title={t.velocitySparkTooltip(daysAgo, cnt)}
                      />
                    );
                  })}
                </div>
              );
            })()}
          </div>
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

      {/* Live Parallel Active Workstreams (Tree or Strip) */}
      <ActiveStreamsTree
        streams={activeStreams}
        liveStreamsCount={liveStreamsCount}
        onlyLiveStreams={onlyLiveStreams}
        onToggleOnlyLive={setOnlyLiveStreams}
        onOpenEpic={onOpenEpic}
        onOpenIssue={onOpenIssue}
      />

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
            className={`br-seg-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={() => setViewMode('cards')}
          >
            {t.viewCardsBtn}
          </button>
          <button
            type="button"
            className={`br-seg-btn ${viewMode === 'treemap' ? 'active' : ''}`}
            onClick={() => setViewMode('treemap')}
          >
            {t.viewTreemapBtn}
          </button>
          <button
            type="button"
            className={`br-seg-btn ${viewMode === 'table' ? 'active' : ''}`}
            onClick={() => setViewMode('table')}
          >
            {t.viewTableBtn}
          </button>
        </div>
        {hasSubEpics && viewMode !== 'treemap' && (
          <div className="br-seg">
            <button
              type="button"
              className={`br-seg-btn ${hierarchyMode === 'tree' ? 'active' : ''}`}
              onClick={() => setHierarchyMode('tree')}
            >
              {t.hierarchyTreeBtn}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${hierarchyMode === 'flat' ? 'active' : ''}`}
              onClick={() => setHierarchyMode('flat')}
            >
              {t.hierarchyFlatBtn}
            </button>
          </div>
        )}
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
        {(almostDoneCount > 0 || almostDoneOnly) && (
          <button
            type="button"
            className={`br-chip-toggle ${almostDoneOnly ? 'active' : ''}`}
            onClick={() => setAlmostDoneOnly((v) => !v)}
            title={t.smartAlmostDoneTooltip}
          >
            {t.smartAlmostDoneBtn(almostDoneCount)}
          </button>
        )}
        {(blockedCardsCount > 0 || blockedOnly) && (
          <button
            type="button"
            className={`br-chip-toggle warn ${blockedOnly ? 'active' : ''}`}
            onClick={() => setBlockedOnly((v) => !v)}
            title={t.smartBlockedTooltip}
          >
            {t.smartBlockedBtn(blockedCardsCount)}
          </button>
        )}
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

      {/* Epic & Feature Visualization */}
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
                  setAlmostDoneOnly(false);
                  setBlockedOnly(false);
                  handleFilterChange('all_open');
                }}
              >
                {t.resetFiltersBtn}
              </button>
            </div>
          );
        }

        const epicNodes: EpicTreeNode[] =
          hierarchyMode === 'tree'
            ? buildEpicHierarchy(filteredEpics)
            : filteredEpics.map((card) => ({ card, children: [] }));

        if (viewMode === 'treemap') {
          const treemapCards = [
            ...(showEpics ? epicNodes.map((n) => n.card) : []),
            ...(showFeatures ? filteredFeatures : []),
          ];
          return (
            <PortfolioTreemap
              cards={treemapCards}
              onOpenEpic={onOpenEpic}
              onOpenIssue={onOpenIssue}
            />
          );
        }

        if (viewMode === 'table') {
          const tableCards = [
            ...(showEpics ? filteredEpics : []),
            ...(showFeatures ? filteredFeatures : []),
          ];
          return (
            <PortfolioTable
              cards={tableCards}
              hierarchyMode={hierarchyMode}
              onOpenEpic={onOpenEpic}
              onOpenIssue={onOpenIssue}
            />
          );
        }

        const renderCardNode = (node: EpicTreeNode, compactQueue = false) => {
          const { card, children } = node;
          const isFeature = card.issueType === 'feature';
          const isLeafFeature = isFeature && card.counts.total === 0;
          const tier = classifyEpicSizeTier(card.counts.total);
          const nestedSubEpics =
            children.length > 0 ? collectNestedSubEpics(children) : [];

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
              className={`br-epic-card ${isLeafFeature ? 'is-feature-leaf' : ''} ${compactQueue ? 'is-queue' : ''}`}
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
                  {!isLeafFeature && (
                    <span className="br-size-tier" title={t.sizeTierTooltip(tier, card.counts.total)}>
                      {tier}
                    </span>
                  )}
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

              {!compactQueue && !isLeafFeature && card.miniWaves.length > 0 && (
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
                  {card.counts.blocked > 0 && (
                    <span
                      className="br-pill br-pill-warn"
                      title={t.kpiBlockedSub(card.counts.blocked)}
                    >
                      ● {card.counts.blocked}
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
                  {!compactQueue && card.maxWaveWidth >= 2 && (
                    <span className="br-pill" title={t.maxWaveTitle}>
                      {t.maxWavePill(card.maxWaveWidth)}
                    </span>
                  )}
                  {!compactQueue && card.syncGateCount > 0 && (
                    <span className="br-pill" title={t.syncGatesTitle}>
                      {t.syncGatesPill(card.syncGateCount)}
                    </span>
                  )}
                </div>
              )}

              {nestedSubEpics.length > 0 && (
                <div className="br-subepics-list" onClick={(e) => e.stopPropagation()}>
                  <div className="br-subepics-label">{t.subEpicsCount(nestedSubEpics.length)}</div>
                  {nestedSubEpics.slice(0, compactQueue ? 3 : 5).map(({ node: subNode, depth }) => (
                    <button
                      key={subNode.card.id}
                      type="button"
                      className="br-subepic-row"
                      style={depth > 0 ? { marginLeft: depth * 10 } : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEpic(subNode.card.id);
                      }}
                      title={subNode.card.title}
                    >
                      <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                        {subNode.card.id}
                      </span>
                      <span className="br-subepic-title">{subNode.card.title}</span>
                      <span className="br-mono" style={{ color: 'var(--br-text-muted)' }}>
                        {subNode.card.counts.completionPct}%
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {!compactQueue && !isLeafFeature && card.activeItems.length > 0 && (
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

        const shouldSplitFocusQueue =
          showEpics &&
          (filterMode === 'all_open' || filterMode === 'with_closed') &&
          !almostDoneOnly &&
          !blockedOnly;
        const focusEpicNodes = shouldSplitFocusQueue
          ? epicNodes.filter(hasActiveFocusSubtree)
          : epicNodes;
        const queueEpicNodes = shouldSplitFocusQueue
          ? epicNodes.filter((n) => !hasActiveFocusSubtree(n))
          : [];
        const hasSplit = focusEpicNodes.length > 0 && queueEpicNodes.length > 0;

        const renderEpicsContent = () => {
          if (!hasSplit) {
            return (
              <div className="br-epic-grid">
                {epicNodes.map((n) => renderCardNode(n, false))}
              </div>
            );
          }
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="br-portfolio-group">
                <div className="br-portfolio-group-head">
                  <span className="br-pulse-dot" />
                  <span>{t.focusSectionTitle}</span>
                  <span className="br-pill">{focusEpicNodes.length}</span>
                </div>
                <div className="br-epic-grid">
                  {focusEpicNodes.map((n) => renderCardNode(n, false))}
                </div>
              </div>
              <div className="br-portfolio-group">
                <button
                  type="button"
                  className="br-portfolio-group-toggle"
                  title={t.toggleQueueCollapseTitle}
                  onClick={() => setQueueCollapsed((v) => !v)}
                >
                  <span>{queueCollapsed ? '▸' : '▾'}</span>
                  <span>{t.queueSectionTitle}</span>
                  <span className="br-pill">{queueEpicNodes.length}</span>
                </button>
                {!queueCollapsed && (
                  <div className="br-epic-grid">
                    {queueEpicNodes.map((n) => renderCardNode(n, true))}
                  </div>
                )}
              </div>
            </div>
          );
        };

        return (
          <>
            {showEpics && (
              <div className="br-portfolio-group">
                {allFeatures.length > 0 && (
                  <div className="br-portfolio-group-head">
                    <span>{t.epicsSectionTitle}</span>
                    <span className="br-pill">{epicNodes.length}</span>
                  </div>
                )}
                {renderEpicsContent()}
              </div>
            )}
            {showFeatures && (
              <div className="br-portfolio-group">
                <div className="br-portfolio-group-head">
                  <span>{t.featuresSectionTitle}</span>
                  <span className="br-pill">{filteredFeatures.length}</span>
                </div>
                <div className="br-epic-grid">
                  {filteredFeatures.map((f) => renderCardNode({ card: f, children: [] }, false))}
                </div>
              </div>
            )}
          </>
        );
      })()}
    </div>
  );
};
