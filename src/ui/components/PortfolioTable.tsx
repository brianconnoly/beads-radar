import React, { useMemo, useState } from 'react';
import { useI18n } from '../i18n.js';
import {
  buildEpicHierarchy,
  classifyEpicSizeTier,
  flattenEpicTree,
  type EpicTreeNode,
} from '../portfolioLayout.js';
import type { PortfolioEpicCard } from '../types.js';
import { PriorityPill, StatusBadge } from './StatusBadge.js';

type SortKey =
  | 'default'
  | 'priority'
  | 'progress'
  | 'total'
  | 'active'
  | 'ready'
  | 'blocked'
  | 'velocity'
  | 'updated';

interface PortfolioTableProps {
  cards: PortfolioEpicCard[];
  hierarchyMode: 'tree' | 'flat';
  onOpenEpic: (epicId: string) => void;
  onOpenIssue: (issueId: string) => void;
}

function compareCards(a: PortfolioEpicCard, b: PortfolioEpicCard, key: SortKey, dir: 'asc' | 'desc'): number {
  const mult = dir === 'asc' ? 1 : -1;
  switch (key) {
    case 'priority':
      return (a.priority - b.priority) * mult;
    case 'progress':
      return (a.counts.completionPct - b.counts.completionPct) * mult;
    case 'total':
      return (a.counts.total - b.counts.total) * mult;
    case 'active':
      return (
        (a.liveInProgress7d + a.staleInProgress - (b.liveInProgress7d + b.staleInProgress)) * mult
      );
    case 'ready':
      return (a.readyParallelCount - b.readyParallelCount) * mult;
    case 'blocked':
      return (a.counts.blocked - b.counts.blocked) * mult;
    case 'velocity':
      return (a.closedLast7d - b.closedLast7d) * mult;
    case 'updated':
      return (a.lastActivityAt ?? '').localeCompare(b.lastActivityAt ?? '') * mult;
    default:
      return 0;
  }
}

function sortTreeNodes(nodes: EpicTreeNode[], key: SortKey, dir: 'asc' | 'desc'): EpicTreeNode[] {
  if (key === 'default') return nodes;
  return nodes
    .slice()
    .sort((a, b) => compareCards(a.card, b.card, key, dir))
    .map((n) => ({
      card: n.card,
      children: sortTreeNodes(n.children, key, dir),
    }));
}

export const PortfolioTable: React.FC<PortfolioTableProps> = ({
  cards,
  hierarchyMode,
  onOpenEpic,
  onOpenIssue,
}) => {
  const { t, formatShortTime } = useI18n();
  const [sortKey, setSortKey] = useState<SortKey>('default');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(() => new Set());

  const rows = useMemo(() => {
    const baseNodes: EpicTreeNode[] =
      hierarchyMode === 'tree'
        ? buildEpicHierarchy(cards)
        : cards.map((card) => ({ card, children: [] }));
    const sorted = sortTreeNodes(baseNodes, sortKey, sortDir);
    const expanded = new Set<string>();
    for (const c of cards) {
      if (!collapsedIds.has(c.id)) expanded.add(c.id);
    }
    return flattenEpicTree(sorted, expanded);
  }, [cards, hierarchyMode, sortKey, sortDir, collapsedIds]);

  const handleSort = (nextKey: SortKey) => {
    if (sortKey === nextKey) {
      if (sortDir === 'desc') setSortDir('asc');
      else setSortKey('default');
    } else {
      setSortKey(nextKey);
      setSortDir(nextKey === 'priority' ? 'asc' : 'desc');
    }
  };

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const sortArrow = (key: SortKey) => {
    if (sortKey !== key) return '';
    return sortDir === 'asc' ? ' ↑' : ' ↓';
  };

  return (
    <div className="br-table-wrap">
      <table className="br-table">
        <thead>
          <tr>
            <th>
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('priority')}>
                {t.tableColEpic}
                {sortArrow('priority')}
              </button>
            </th>
            <th>{t.tableColStatus}</th>
            <th>
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('progress')}>
                {t.tableColProgress}
                {sortArrow('progress')}
              </button>
            </th>
            <th className="num">
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('active')}>
                {t.tableColActive}
                {sortArrow('active')}
              </button>
            </th>
            <th className="num">
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('ready')}>
                {t.tableColReady}
                {sortArrow('ready')}
              </button>
            </th>
            <th className="num">
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('blocked')}>
                {t.tableColBlocked}
                {sortArrow('blocked')}
              </button>
            </th>
            <th className="num">
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('velocity')}>
                {t.tableColVelocity}
                {sortArrow('velocity')}
              </button>
            </th>
            <th className="num">
              <button type="button" className="br-table-sort-btn" onClick={() => handleSort('updated')}>
                {t.tableColUpdated}
                {sortArrow('updated')}
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ node, depth, hasChildren }) => {
            const { card } = node;
            const isFeature = card.issueType === 'feature';
            const isLeafFeature = isFeature && card.counts.total === 0;
            const isCollapsed = collapsedIds.has(card.id);
            const tier = classifyEpicSizeTier(card.counts.total);

            return (
              <tr
                key={card.id}
                className="br-table-row"
                onClick={() => (isLeafFeature ? onOpenIssue(card.id) : onOpenEpic(card.id))}
              >
                <td>
                  <div className="br-table-epic-cell" style={{ paddingLeft: depth * 18 }}>
                    {hasChildren ? (
                      <button
                        type="button"
                        className="br-table-chevron"
                        onClick={(e) => toggleExpand(card.id, e)}
                        aria-label={card.id}
                      >
                        {isCollapsed ? '▸' : '▾'}
                      </button>
                    ) : (
                      <span className="br-table-chevron-spacer" />
                    )}
                    <PriorityPill priority={card.priority} />
                    <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                      {card.id}
                    </span>
                    {isFeature && <span className="br-pill br-pill-feature">{t.featureBadge}</span>}
                    <span className="br-table-title" title={card.title}>
                      {card.title}
                    </span>
                    {!isLeafFeature && (
                      <span className="br-size-tier" title={t.sizeTierTooltip(tier, card.counts.total)}>
                        {tier}
                      </span>
                    )}
                  </div>
                </td>
                <td>
                  <StatusBadge
                    status={
                      !isLeafFeature && card.effectiveStatus === 'ready' && card.liveInProgress7d > 0
                        ? 'in_progress'
                        : card.effectiveStatus
                    }
                    isEpic={!isLeafFeature}
                  />
                </td>
                <td>
                  {isLeafFeature ? (
                    <span style={{ color: 'var(--br-text-faint)' }}>—</span>
                  ) : (
                    <div className="br-table-prog">
                      <div className="br-table-prog-bar">
                        <div
                          className="br-prog-seg-closed"
                          style={{ width: `${card.counts.completionPct}%` }}
                        />
                      </div>
                      <span className="br-mono">
                        {card.counts.completionPct}% ({card.counts.closed}/{card.counts.total})
                      </span>
                    </div>
                  )}
                </td>
                <td className="num br-mono">
                  {card.liveInProgress7d > 0 ? (
                    <span style={{ color: 'var(--br-progress)', fontWeight: 700 }}>
                      ⚡{card.liveInProgress7d}
                    </span>
                  ) : card.staleInProgress > 0 ? (
                    <span style={{ color: 'var(--br-ready)' }}>⏳{card.staleInProgress}</span>
                  ) : (
                    <span style={{ color: 'var(--br-text-faint)' }}>0</span>
                  )}
                </td>
                <td className="num br-mono">{card.readyParallelCount}</td>
                <td className="num br-mono">
                  {card.counts.blocked > 0 ? (
                    <span style={{ color: 'var(--br-blocked)', fontWeight: 600 }}>
                      {card.counts.blocked}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--br-text-faint)' }}>0</span>
                  )}
                </td>
                <td className="num br-mono">
                  {card.closedLast7d > 0 ? (
                    <span style={{ color: 'var(--br-closed)', fontWeight: 600 }}>
                      +{card.closedLast7d}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--br-text-faint)' }}>0</span>
                  )}
                </td>
                <td className="num" style={{ color: 'var(--br-text-faint)', whiteSpace: 'nowrap' }}>
                  {formatShortTime(card.lastActivityAt)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
