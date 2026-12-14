import React from 'react';
import { useI18n } from '../i18n.js';

interface SkeletonProps {
  connected?: boolean;
}

const RadarLoadingHero: React.FC<{
  connected?: boolean;
  variant: 'portfolio' | 'epic';
}> = ({ connected, variant }) => {
  const { t } = useI18n();
  const subtitle = !connected
    ? t.loadingConnectingSubtitle
    : variant === 'epic'
      ? t.loadingEpicSubtitle
      : t.loadingPortfolioSubtitle;

  return (
    <div className="br-loader-hero">
      <div className="br-loader-halo" aria-hidden="true" />

      <div className="br-loader-orb" aria-hidden="true">
        <div className="br-loader-sweep" />
        <svg className="br-loader-svg" viewBox="0 0 96 96" fill="none">
          <circle
            className="br-loader-ring-outer"
            cx="48"
            cy="48"
            r="38"
            stroke="var(--br-accent)"
            strokeOpacity="0.28"
            strokeWidth="1.25"
            strokeDasharray="4 4"
          />
          <circle
            className="br-loader-ring-inner"
            cx="48"
            cy="48"
            r="24"
            stroke="var(--br-closed)"
            strokeOpacity="0.32"
            strokeWidth="1.25"
            strokeDasharray="3 5"
          />
          <path
            className="br-loader-edge"
            d="M22 48 C31 48, 31 28, 48 28"
            stroke="#38bdf8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            className="br-loader-edge"
            d="M22 48 C31 48, 31 68, 48 68"
            stroke="#a78bfa"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            className="br-loader-edge"
            d="M48 28 C65 28, 65 48, 74 48"
            stroke="#34d399"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            className="br-loader-edge"
            d="M48 68 C65 68, 65 48, 74 48"
            stroke="#fbbf24"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <circle className="br-loader-node" cx="22" cy="48" r="5.5" fill="#34d399" stroke="#f8fafc" strokeWidth="1.5" />
          <circle className="br-loader-node" cx="48" cy="28" r="5" fill="#38bdf8" stroke="#f8fafc" strokeWidth="1.5" />
          <circle className="br-loader-node" cx="48" cy="68" r="5" fill="#a78bfa" stroke="#f8fafc" strokeWidth="1.5" />
          <circle className="br-loader-node" cx="74" cy="48" r="5.5" fill="#fbbf24" stroke="#f8fafc" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="br-loader-title">Beads Radar</div>

      <div className="br-loader-status">
        <span className="br-pulse-dot" />
        <span>{subtitle}</span>
      </div>

      <div className="br-loader-track" aria-hidden="true">
        <div className="br-loader-bar" />
      </div>
    </div>
  );
};

export const PortfolioSkeleton: React.FC<SkeletonProps> = ({ connected }) => {
  const { t } = useI18n();
  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
      aria-busy="true"
      aria-label={t.loadingPortfolioAria}
    >
      <RadarLoadingHero connected={connected} variant="portfolio" />

      <div className="br-skel-fade-mask" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div className="br-kpi-grid">
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="br-kpi" style={{ cursor: 'default' }}>
              <div className="br-skel" style={{ width: '56%', height: 10 }} />
              <div className="br-skel" style={{ width: '38%', height: 22, marginTop: 6 }} />
              <div className="br-skel" style={{ width: '72%', height: 10, marginTop: 4 }} />
            </div>
          ))}
        </div>

        <div className="br-epic-grid">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div key={idx} className="br-epic-card" style={{ cursor: 'default' }}>
              <div className="br-epic-card-head">
                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                  <div className="br-skel" style={{ width: 26, height: 18 }} />
                  <div className="br-skel" style={{ width: 72, height: 14 }} />
                </div>
                <div className="br-skel" style={{ width: 68, height: 20, borderRadius: 999 }} />
              </div>
              <div className="br-skel" style={{ width: '90%', height: 16 }} />
              <div className="br-skel" style={{ width: '64%', height: 15 }} />
              <div className="br-skel" style={{ width: '100%', height: 7, borderRadius: 999 }} />
              <div style={{ display: 'flex', gap: 6 }}>
                <div className="br-skel" style={{ width: 70, height: 20 }} />
                <div className="br-skel" style={{ width: 62, height: 20 }} />
                <div className="br-skel" style={{ width: 66, height: 20 }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const EpicSkeleton: React.FC<SkeletonProps> = ({ connected }) => {
  const { t } = useI18n();
  return (
    <div
      className="br-epic-wrap dag-mode"
      aria-busy="true"
      aria-label={t.loadingEpicAria}
    >
      <RadarLoadingHero connected={connected} variant="epic" />

      <div className="br-dag-shell br-skel-fade-mask">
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
            <div
              key={col}
              style={{ display: 'flex', flexDirection: 'column', gap: 14, width: 250, flexShrink: 0 }}
            >
              <div className="br-skel" style={{ width: 140, height: 14 }} />
              {Array.from({ length: col === 1 ? 3 : 2 }).map((__, row) => (
                <div
                  key={row}
                  className="br-dag-node"
                  style={{ position: 'relative', width: 250, height: 108, cursor: 'default' }}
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
