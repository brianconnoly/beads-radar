import React from 'react';
import { useI18n } from '../i18n.js';

export const PortfolioSkeleton: React.FC = () => {
  const { t } = useI18n();
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }} aria-busy="true" aria-label={t.loadingPortfolioAria}>
      <div className="br-kpi-grid">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="br-kpi">
            <div className="br-skel" style={{ width: '58%', height: 10 }} />
            <div className="br-skel" style={{ width: '42%', height: 24, marginTop: 6 }} />
            <div className="br-skel" style={{ width: '74%', height: 10, marginTop: 4 }} />
          </div>
        ))}
      </div>

      <div className="br-section">
        <div className="br-section-head">
          <div className="br-skel" style={{ width: 220, height: 14 }} />
          <div className="br-skel" style={{ width: 150, height: 12 }} />
        </div>
        <div className="br-stream-strip">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="br-stream-chip" style={{ width: 250, minHeight: 46, cursor: 'default' }}>
              <div className="br-skel" style={{ width: '70%', height: 11 }} />
              <div className="br-skel" style={{ width: '92%', height: 13, marginTop: 4 }} />
            </div>
          ))}
        </div>
      </div>

      <div className="br-filters">
        <div className="br-skel" style={{ flex: 1, minWidth: 180, height: 30 }} />
        <div className="br-skel" style={{ width: 280, height: 30 }} />
        <div className="br-skel" style={{ width: 120, height: 30 }} />
      </div>

      <div className="br-epic-grid">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="br-epic-card" style={{ cursor: 'default' }}>
            <div className="br-epic-card-head">
              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <div className="br-skel" style={{ width: 26, height: 18 }} />
                <div className="br-skel" style={{ width: 72, height: 14 }} />
              </div>
              <div className="br-skel" style={{ width: 68, height: 20, borderRadius: 999 }} />
            </div>
            <div className="br-skel" style={{ width: '92%', height: 16 }} />
            <div className="br-skel" style={{ width: '68%', height: 16 }} />
            <div className="br-skel" style={{ width: '100%', height: 7, borderRadius: 999 }} />
            <div className="br-skel" style={{ width: '100%', height: 28 }} />
            <div style={{ display: 'flex', gap: 6 }}>
              <div className="br-skel" style={{ width: 74, height: 20 }} />
              <div className="br-skel" style={{ width: 64, height: 20 }} />
              <div className="br-skel" style={{ width: 68, height: 20 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EpicSkeleton: React.FC = () => {
  const { t } = useI18n();
  return (
    <div className="br-epic-wrap dag-mode" aria-busy="true" aria-label={t.loadingEpicAria}>
      <div className="br-epic-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <div className="br-skel" style={{ width: 210, height: 24 }} />
          <div className="br-skel" style={{ width: 260, height: 26 }} />
        </div>
        <div className="br-skel" style={{ width: '60%', height: 20 }} />
        <div className="br-skel" style={{ width: '100%', height: 7, borderRadius: 999 }} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="br-skel" style={{ width: 108, height: 22 }} />
          ))}
        </div>
      </div>

      <div className="br-dag-shell">
        <div className="br-dag-toolbar">
          <div className="br-skel" style={{ width: 320, height: 26 }} />
          <div className="br-skel" style={{ width: 220, height: 26 }} />
        </div>
        <div
          className="br-dag-viewport"
          style={{
            display: 'flex',
            gap: 28,
            padding: 24,
            cursor: 'default',
            overflow: 'hidden',
          }}
        >
          {Array.from({ length: 3 }).map((_, col) => (
            <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 250, flexShrink: 0 }}>
              <div className="br-skel" style={{ width: 140, height: 14 }} />
              {Array.from({ length: col === 1 ? 3 : 2 }).map((__, row) => (
                <div
                  key={row}
                  className="br-dag-node"
                  style={{ position: 'relative', width: 250, height: 114, cursor: 'default' }}
                >
                  <div className="br-skel" style={{ width: '55%', height: 14 }} />
                  <div className="br-skel" style={{ width: '92%', height: 14 }} />
                  <div className="br-skel" style={{ width: '74%', height: 14 }} />
                  <div className="br-skel" style={{ width: '60%', height: 16 }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
