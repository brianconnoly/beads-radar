import React, { useMemo } from 'react';
import { useI18n } from '../i18n.js';
import {
  classifyEpicSizeTier,
  computeSquarifiedTreemap,
  isFocusCard,
  treemapWeightForCard,
} from '../portfolioLayout.js';
import type { PortfolioEpicCard } from '../types.js';

interface PortfolioTreemapProps {
  cards: PortfolioEpicCard[];
  onOpenEpic: (epicId: string) => void;
  onOpenIssue: (issueId: string) => void;
}

export const PortfolioTreemap: React.FC<PortfolioTreemapProps> = ({
  cards,
  onOpenEpic,
  onOpenIssue,
}) => {
  const { t } = useI18n();

  const { rects, cardById } = useMemo(() => {
    const map = new Map<string, PortfolioEpicCard>();
    const inputs = cards.map((card) => {
      map.set(card.id, card);
      return { id: card.id, weight: treemapWeightForCard(card) };
    });
    return {
      rects: computeSquarifiedTreemap(inputs, 100, 100),
      cardById: map,
    };
  }, [cards]);

  if (cards.length === 0) return null;

  return (
    <div className="br-treemap-wrap">
      <div className="br-treemap-legend">{t.treemapLegend}</div>
      <div className="br-treemap">
        {rects.map((rect) => {
          const card = cardById.get(rect.id);
          if (!card) return null;
          const isLeafFeature = card.issueType === 'feature' && card.counts.total === 0;
          const active = isFocusCard(card);
          const tier = classifyEpicSizeTier(card.counts.total);
          const area = rect.w * rect.h;
          const showTitle = area >= 44 && rect.h >= 12 && rect.w >= 11;
          const showDetails = area >= 90 && rect.h >= 18 && rect.w >= 15;
          const pct = card.counts.completionPct;

          return (
            <div
              key={rect.id}
              className="br-treemap-cell"
              style={{
                left: `${rect.x}%`,
                top: `${rect.y}%`,
                width: `${rect.w}%`,
                height: `${rect.h}%`,
              }}
            >
              <button
                type="button"
                className={`br-treemap-tile ${active ? 'is-focus' : ''} ${card.status === 'closed' ? 'is-closed' : ''}`}
                title={`${card.id} · ${card.title}\n${pct}% (${card.counts.closed}/${card.counts.total}) · ⚡${card.liveInProgress7d} · ●${card.counts.blocked}`}
                onClick={() => (isLeafFeature ? onOpenIssue(card.id) : onOpenEpic(card.id))}
              >
                <div
                  className="br-treemap-fill"
                  style={{ width: `${isLeafFeature ? (card.status === 'closed' ? 100 : 0) : pct}%` }}
                />
                <div className="br-treemap-content">
                  <div className="br-treemap-top">
                    <span className="br-mono br-treemap-id">
                      {active && <span className="br-pulse-dot" />}
                      {card.id}
                    </span>
                    <span className="br-mono br-treemap-pct">
                      {isLeafFeature ? card.effectiveStatus : `${pct}%`}
                    </span>
                  </div>
                  {showTitle && <div className="br-treemap-title">{card.title}</div>}
                  {showDetails && (
                    <div className="br-treemap-meta">
                      {!isLeafFeature && (
                        <span className="br-size-tier" title={t.sizeTierTooltip(tier, card.counts.total)}>
                          {tier} · {card.counts.closed}/{card.counts.total}
                        </span>
                      )}
                      {card.liveInProgress7d > 0 && (
                        <span className="br-pill br-pill-accent" style={{ fontSize: 10 }}>
                          ⚡{card.liveInProgress7d}
                        </span>
                      )}
                      {card.counts.blocked > 0 && (
                        <span className="br-pill br-pill-warn" style={{ fontSize: 10 }}>
                          ●{card.counts.blocked}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
