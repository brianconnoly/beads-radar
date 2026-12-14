import React, { useMemo, useState } from 'react';
import { useI18n } from '../i18n.js';
import {
  buildActiveStreamTree,
  type ActiveStreamEpicGroup,
  type ActiveStreamTreeNode,
} from '../portfolioLayout.js';
import type { PortfolioActiveStream } from '../types.js';
import { FreshnessBadge } from './StatusBadge.js';

interface ActiveStreamsTreeProps {
  streams: PortfolioActiveStream[];
  liveStreamsCount: number;
  onlyLiveStreams: boolean;
  onToggleOnlyLive: (next: boolean) => void;
  onOpenEpic: (epicId: string, focusIssueId?: string) => void;
  onOpenIssue: (issueId: string) => void;
}

const StreamTreeBranch: React.FC<{
  node: ActiveStreamTreeNode;
  group: ActiveStreamEpicGroup;
  blockerLabel: string;
  blockerTooltip: string;
  onOpenEpic: (epicId: string, focusIssueId?: string) => void;
  onOpenIssue: (issueId: string) => void;
}> = ({ node, group, blockerLabel, blockerTooltip, onOpenEpic, onOpenIssue }) => {
  const { stream, children } = node;
  return (
    <div className="br-stream-tree-branch">
      <button
        type="button"
        className={`br-stream-tree-node ${stream.isStale ? 'is-stale' : ''}`}
        onClick={() =>
          stream.isStandaloneLeaf
            ? onOpenIssue(stream.id)
            : onOpenEpic(group.epicId, stream.id)
        }
        title={`${group.epicTitle}\n${stream.title}`}
      >
        <div className="br-stream-tree-row-top">
          <span className="br-mono" style={{ color: 'var(--br-progress)', fontWeight: 600 }}>
            {stream.id}
          </span>
          <span className="br-stream-tree-title">{stream.title}</span>
        </div>
        <div className="br-stream-tree-meta">
          <FreshnessBadge
            freshness={stream.freshness}
            ageHours={stream.ageHours}
            isStaleInProgress={stream.isStale}
          />
          {stream.assignee && <span className="br-pill">{stream.assignee}</span>}
          {stream.hasOpenBlockers && (
            <span className="br-pill br-pill-warn" title={blockerTooltip}>
              {blockerLabel}
            </span>
          )}
        </div>
      </button>
      {children.length > 0 && (
        <div className="br-stream-tree-children">
          {children.map((child) => (
            <StreamTreeBranch
              key={child.stream.id}
              node={child}
              group={group}
              blockerLabel={blockerLabel}
              blockerTooltip={blockerTooltip}
              onOpenEpic={onOpenEpic}
              onOpenIssue={onOpenIssue}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const ActiveStreamsTree: React.FC<ActiveStreamsTreeProps> = ({
  streams,
  liveStreamsCount,
  onlyLiveStreams,
  onToggleOnlyLive,
  onOpenEpic,
  onOpenIssue,
}) => {
  const { t } = useI18n();
  const [viewMode, setViewMode] = useState<'tree' | 'strip'>('tree');

  const visibleStreams = useMemo(
    () =>
      onlyLiveStreams && liveStreamsCount > 0 ? streams.filter((s) => !s.isStale) : streams,
    [streams, onlyLiveStreams, liveStreamsCount],
  );

  const groups = useMemo(() => buildActiveStreamTree(visibleStreams), [visibleStreams]);

  if (streams.length === 0) return null;

  return (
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
                onClick={() => onToggleOnlyLive(true)}
                title={t.streamsLiveTooltip}
              >
                {t.streamsLiveBtn(liveStreamsCount)}
              </button>
              <button
                type="button"
                className={`br-seg-btn ${!onlyLiveStreams ? 'active' : ''}`}
                onClick={() => onToggleOnlyLive(false)}
                title={t.streamsAllTooltip}
              >
                {t.streamsAllBtn(streams.length)}
              </button>
            </div>
          )}
          <div className="br-seg">
            <button
              type="button"
              className={`br-seg-btn ${viewMode === 'tree' ? 'active' : ''}`}
              onClick={() => setViewMode('tree')}
            >
              {t.streamsTreeBtn}
            </button>
            <button
              type="button"
              className={`br-seg-btn ${viewMode === 'strip' ? 'active' : ''}`}
              onClick={() => setViewMode('strip')}
            >
              {t.streamsStripBtn}
            </button>
          </div>
          <span style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>{t.streamsHint}</span>
        </div>
      </div>

      {viewMode === 'tree' ? (
        <div className="br-stream-tree-grid">
          {groups.map((group) => (
            <div key={group.epicId} className="br-stream-group">
              <button
                type="button"
                className="br-stream-group-head"
                onClick={() =>
                  group.isStandaloneLeaf
                    ? onOpenIssue(group.epicId)
                    : onOpenEpic(group.epicId)
                }
                title={group.epicTitle}
              >
                <span className="br-mono" style={{ fontWeight: 700, color: 'var(--br-accent)' }}>
                  {group.epicId}
                </span>
                <span className="br-stream-group-title">{group.epicTitle}</span>
                <span className="br-pill">{group.totalCount}</span>
              </button>
              <div className="br-stream-group-nodes">
                {group.roots.map((rootNode) => (
                  <StreamTreeBranch
                    key={rootNode.stream.id}
                    node={rootNode}
                    group={group}
                    blockerLabel={t.blockerTag}
                    blockerTooltip={t.blockerTagTooltip}
                    onOpenEpic={onOpenEpic}
                    onOpenIssue={onOpenIssue}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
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
      )}
    </div>
  );
};
