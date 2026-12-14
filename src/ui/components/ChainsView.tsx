import React, { useState } from 'react';
import { useI18n } from '../i18n.js';
import type { ActiveChain, ChainNodeRef, EpicRadarView } from '../types.js';
import { FreshnessBadge, PriorityPill, StatusBadge, statusIcon } from './StatusBadge.js';

interface ChainsViewProps {
  epicView: EpicRadarView;
  onSelectNode: (nodeId: string) => void;
}

const NodeChip: React.FC<{ node: ChainNodeRef; onClick: () => void }> = ({ node, onClick }) => (
  <button type="button" className="br-chain-node" onClick={onClick} title={node.title}>
    <span>{statusIcon(node.effectiveStatus)}</span>
    <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
      {node.id}
    </span>
    <span className="br-chain-node-title">{node.title}</span>
  </button>
);

const ChainCard: React.FC<{
  chain: ActiveChain;
  onSelectNode: (nodeId: string) => void;
}> = ({ chain, onSelectNode }) => {
  const { t } = useI18n();
  const isStale = chain.node.isStaleInProgress;
  return (
    <div className="br-chain-card">
      <div className="br-chain-flow">
        {chain.upstream.map((up) => (
          <React.Fragment key={up.id}>
            <NodeChip node={up} onClick={() => onSelectNode(up.id)} />
            <span style={{ color: 'var(--br-text-faint)' }}>→</span>
          </React.Fragment>
        ))}

        <button
          type="button"
          className="br-chain-node"
          style={{
            borderColor: isStale ? 'var(--br-ready)' : 'var(--br-progress)',
            background: isStale ? 'var(--br-ready-soft)' : 'var(--br-progress-soft)',
            fontWeight: 700,
            maxWidth: 340,
          }}
          onClick={() => onSelectNode(chain.node.id)}
        >
          <span className={isStale ? 'br-stale-dot' : 'br-pulse-dot'} />
          <span className="br-mono">{chain.node.id}</span>
          <span className="br-chain-node-title">{chain.node.title}</span>
          {chain.node.assignee && (
            <span className="br-pill" style={{ fontSize: 10 }}>
              {chain.node.assignee}
            </span>
          )}
        </button>

        {chain.downstream.length > 0 && (
          <>
            <span style={{ color: 'var(--br-text-faint)' }}>→</span>
            {chain.downstream.slice(0, 3).map((down) => (
              <NodeChip key={down.id} node={down} onClick={() => onSelectNode(down.id)} />
            ))}
          </>
        )}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: 11 }}>
        <FreshnessBadge
          freshness={chain.node.freshness}
          ageHours={chain.node.ageHours}
          isStaleInProgress={chain.node.isStaleInProgress}
        />
        <span className="br-pill" title={t.unlocksCountTooltip(chain.unlocksCount)}>
          {t.unlocksCountLabel} <strong>{chain.unlocksCount}</strong>
        </span>
        <span className="br-pill" title={t.remainingDepthTooltip(chain.remainingDepth)}>
          {t.remainingDepthLabel} <strong>{chain.remainingDepth}</strong>
        </span>
        {chain.hasOpenBlockers && (
          <span
            className="br-pill br-pill-warn"
            title={t.startedWithOpenBlockersTooltip}
          >
            {t.startedWithOpenBlockers}
          </span>
        )}
      </div>
    </div>
  );
};

export const ChainsView: React.FC<ChainsViewProps> = ({ epicView, onSelectNode }) => {
  const { t } = useI18n();
  const { activeChains, readyQueue, milestones, bottlenecks } = epicView;
  const liveChains = activeChains.filter((c) => !c.node.isStaleInProgress);
  const staleChains = activeChains.filter((c) => c.node.isStaleInProgress);
  const [showStale, setShowStale] = useState(liveChains.length === 0);

  return (
    <div className="br-chains-grid">
      {/* Active Chains */}
      <div className="br-section" style={{ gridColumn: '1 / -1' }}>
        <div className="br-section-head">
          <div className="br-section-title">
            <span className="br-pulse-dot" />
            <span>{t.liveChainsTitle}</span>
            <span className="br-pill">{liveChains.length}</span>
          </div>
          {staleChains.length > 0 && (
            <button
              type="button"
              className={`br-btn ${showStale ? 'br-btn-active' : ''}`}
              onClick={() => setShowStale((v) => !v)}
            >
              {t.staleChainsBtn(staleChains.length, showStale)}
            </button>
          )}
        </div>

        {activeChains.length === 0 ? (
          <div style={{ color: 'var(--br-text-faint)', fontSize: 12 }}>
            {t.noActiveChains}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {liveChains.length === 0 && (
              <div style={{ color: 'var(--br-text-faint)', fontSize: 12 }}>
                {t.noFreshChainsShowingStale}
              </div>
            )}
            {liveChains.map((chain) => (
              <ChainCard key={chain.node.id} chain={chain} onSelectNode={onSelectNode} />
            ))}
            {showStale &&
              staleChains.map((chain) => (
                <ChainCard key={chain.node.id} chain={chain} onSelectNode={onSelectNode} />
              ))}
          </div>
        )}
      </div>

      {/* Ready to start in parallel */}
      <div className="br-section">
        <div className="br-section-head">
          <div className="br-section-title">
            <span>{t.readyQueueTitle}</span>
            <span className="br-pill">{readyQueue.length}</span>
          </div>
        </div>
        {readyQueue.length === 0 ? (
          <div style={{ color: 'var(--br-text-faint)', fontSize: 12 }}>
            {t.noReadyIssues}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {readyQueue.map((item) => (
              <button
                key={item.id}
                type="button"
                className="br-chain-card"
                style={{ cursor: 'pointer', textAlign: 'left', color: 'inherit' }}
                onClick={() => onSelectNode(item.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <PriorityPill priority={item.priority} />
                  <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                    {item.id}
                  </span>
                  <StatusBadge status={item.effectiveStatus} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 12.5 }}>{item.title}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Milestones: Forks & Sync Gates */}
      <div className="br-section">
        <div className="br-section-head">
          <div className="br-section-title">
            <span>{t.milestonesTitle}</span>
            <span className="br-pill">{milestones.length}</span>
          </div>
        </div>
        {milestones.length === 0 ? (
          <div style={{ color: 'var(--br-text-faint)', fontSize: 12 }}>
            {t.noMilestones}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {milestones.map((m) => (
              <button
                key={m.node.id}
                type="button"
                className="br-chain-card"
                style={{ cursor: 'pointer', textAlign: 'left', color: 'inherit' }}
                onClick={() => onSelectNode(m.node.id)}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span
                      className="br-pill br-pill-accent"
                      title={
                        m.kind === 'both'
                          ? t.milestoneBothTooltip
                          : m.kind === 'sync_gate'
                            ? t.milestoneSyncTooltip(m.inClosedCount, m.inCount)
                            : t.milestoneForkTooltip(m.outCount)
                      }
                    >
                      {m.kind === 'both'
                        ? t.milestoneBoth
                        : m.kind === 'sync_gate'
                          ? t.milestoneSync(m.inClosedCount, m.inCount)
                          : t.milestoneFork(m.outCount)}
                    </span>
                    <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                      {m.node.id}
                    </span>
                  </div>
                  <StatusBadge status={m.node.effectiveStatus} />
                </div>
                <div style={{ fontWeight: 600, fontSize: 12.5 }}>{m.node.title}</div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottlenecks */}
      {bottlenecks.length > 0 && (
        <div className="br-section" style={{ gridColumn: '1 / -1' }}>
          <div className="br-section-head">
            <div className="br-section-title">
              <span>{t.bottlenecksTitle}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {bottlenecks.map((b) => (
              <button
                key={b.node.id}
                type="button"
                className="br-chain-card"
                style={{
                  cursor: 'pointer',
                  textAlign: 'left',
                  color: 'inherit',
                  flex: '1 1 260px',
                  maxWidth: 380,
                }}
                onClick={() => onSelectNode(b.node.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
                  <span className="br-mono" style={{ color: 'var(--br-text-faint)' }}>
                    {b.node.id}
                  </span>
                  <span
                    className="br-pill br-pill-accent"
                    title={t.bottleneckUnlocksTooltip(b.unlocksCount)}
                  >
                    {t.bottleneckUnlocks(b.unlocksCount)}
                  </span>
                </div>
                <div style={{ fontWeight: 600, fontSize: 12.5 }}>{b.node.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
