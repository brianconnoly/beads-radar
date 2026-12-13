import React, { useEffect, useState } from 'react';
import { useI18n } from '../i18n.js';
import type { EnvironmentInfo, RepoSummary } from '../types.js';

const BEADS_DOCS_URL = 'https://github.com/gastownhall/beads';
const RADAR_REPO_URL = 'https://github.com/brianconnoly/beads-radar';

export const CopyCommandBox: React.FC<{
  command: string;
  caption?: string;
}> = ({ command, caption }) => {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    let ok = false;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(command);
        ok = true;
      }
    } catch {
      ok = false;
    }
    if (!ok) {
      try {
        const ta = document.createElement('textarea');
        ta.value = command;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {caption && (
        <span style={{ fontSize: 11.5, color: 'var(--br-text-faint)' }}>{caption}</span>
      )}
      <div className="br-cmd-box">
        <code className="br-cmd-code">{command}</code>
        <button type="button" className="br-btn" onClick={() => void handleCopy()}>
          {copied ? t.copiedBtn : t.copyBtn}
        </button>
      </div>
    </div>
  );
};

type InstallTab = 'macos' | 'linux' | 'windows' | 'npm' | 'go';

function detectDefaultInstallTab(env: EnvironmentInfo | null): InstallTab {
  if (env?.platform === 'darwin') return 'macos';
  if (env?.platform === 'linux') return 'linux';
  if (env?.platform === 'win32') return 'windows';
  if (typeof navigator !== 'undefined') {
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes('win')) return 'windows';
    if (ua.includes('linux')) return 'linux';
  }
  return 'macos';
}

export const BdNotFoundView: React.FC<{
  environment: EnvironmentInfo | null;
  error: string | null;
  checkingEnv: boolean;
  canMessage: boolean;
  canOpenLinks: boolean;
  onCheckAgain: () => void;
  onAskAgent: (prompt: string) => void;
  onOpenDemo: () => void;
  onOpenLink: (url: string) => void;
}> = ({
  environment,
  error,
  checkingEnv,
  canMessage,
  canOpenLinks,
  onCheckAgain,
  onAskAgent,
  onOpenDemo,
  onOpenLink,
}) => {
  const { t } = useI18n();
  const [tab, setTab] = useState<InstallTab>(() => detectDefaultInstallTab(environment));

  useEffect(() => {
    if (environment?.platform) {
      setTab(detectDefaultInstallTab(environment));
    }
  }, [environment?.platform]);

  const isWin = environment?.platform === 'win32';

  return (
    <div className="br-setup-wrap">
      <div className="br-setup-step">{t.bdNotFoundStep}</div>
      <div className="br-onboarding-title" style={{ fontSize: 17 }}>
        {t.bdNotFoundTitle}
      </div>
      <div className="br-onboarding-desc">{t.bdNotFoundDesc}</div>

      <div className="br-seg" style={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`br-seg-btn ${tab === 'macos' ? 'active' : ''}`}
          onClick={() => setTab('macos')}
        >
          {t.tabMacos}
        </button>
        <button
          type="button"
          className={`br-seg-btn ${tab === 'linux' ? 'active' : ''}`}
          onClick={() => setTab('linux')}
        >
          {t.tabLinux}
        </button>
        <button
          type="button"
          className={`br-seg-btn ${tab === 'windows' ? 'active' : ''}`}
          onClick={() => setTab('windows')}
        >
          {t.tabWindows}
        </button>
        <button
          type="button"
          className={`br-seg-btn ${tab === 'npm' ? 'active' : ''}`}
          onClick={() => setTab('npm')}
        >
          {t.tabNpm}
        </button>
        <button
          type="button"
          className={`br-seg-btn ${tab === 'go' ? 'active' : ''}`}
          onClick={() => setTab('go')}
        >
          {t.tabGo}
        </button>
      </div>

      {tab === 'macos' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <CopyCommandBox command="brew install beads" caption={t.cmdBrewCaption} />
          <CopyCommandBox
            command="curl -fsSL https://raw.githubusercontent.com/gastownhall/beads/main/scripts/install.sh | bash"
            caption={t.cmdScriptCaption}
          />
        </div>
      )}

      {tab === 'linux' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <CopyCommandBox
            command="curl -fsSL https://raw.githubusercontent.com/gastownhall/beads/main/scripts/install.sh | bash"
            caption={t.cmdScriptCaption}
          />
          <CopyCommandBox command="brew install beads" caption={t.cmdBrewCaption} />
        </div>
      )}

      {tab === 'windows' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <CopyCommandBox command="npm install -g @beads/bd" caption={t.cmdNpmCaption} />
          <CopyCommandBox
            command="go install github.com/gastownhall/beads/cmd/bd@latest"
            caption={t.cmdGoCaption}
          />
          <div style={{ fontSize: 11.5, color: 'var(--br-text-faint)' }}>{t.cmdWindowsHint}</div>
        </div>
      )}

      {tab === 'npm' && (
        <CopyCommandBox command="npm install -g @beads/bd" caption={t.cmdNpmCaption} />
      )}

      {tab === 'go' && (
        <CopyCommandBox
          command="go install github.com/gastownhall/beads/cmd/bd@latest"
          caption={t.cmdGoCaption}
        />
      )}

      <div className="br-onboarding-actions">
        <button
          type="button"
          className="br-btn br-btn-primary"
          onClick={onCheckAgain}
          disabled={checkingEnv}
        >
          {checkingEnv ? t.checkingEnvBtn : t.checkAgainBtn}
        </button>
        {canMessage && (
          <button
            type="button"
            className="br-btn"
            onClick={() => onAskAgent(t.askAgentInstallPrompt)}
          >
            {t.askAgentInstallBtn}
          </button>
        )}
        <button type="button" className="br-btn" onClick={onOpenDemo}>
          {t.tryDemoBtn}
        </button>
        {canOpenLinks && (
          <button
            type="button"
            className="br-btn"
            onClick={() => onOpenLink(BEADS_DOCS_URL)}
          >
            {t.beadsDocsBtn}
          </button>
        )}
      </div>

      <details className="br-details">
        <summary>{t.troubleshootTitle}</summary>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
          <div style={{ fontSize: 12, color: 'var(--br-text-muted)' }}>
            {t.troubleshootPathHint(isWin)}
          </div>
          <CopyCommandBox command={isWin ? 'where bd' : 'which bd'} />
          {environment && environment.searchedPaths.length > 0 && (
            <div style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>
              <div>{t.searchedPathsLabel}</div>
              <div className="br-mono" style={{ marginTop: 4, wordBreak: 'break-all' }}>
                {environment.searchedPaths.slice(0, 12).join(', ')}
              </div>
            </div>
          )}
          {(environment?.bdError || error) && (
            <div className="br-mono" style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>
              {environment?.bdError ?? error}
            </div>
          )}
        </div>
      </details>
    </div>
  );
};

export const NoReposView: React.FC<{
  environment: EnvironmentInfo | null;
  checkingEnv: boolean;
  canMessage: boolean;
  addRepoPath: string;
  onAddRepoPathChange: (val: string) => void;
  onSubmitAddRepo: (e: React.FormEvent) => void;
  onRescan: () => void;
  onAskAgent: (prompt: string) => void;
  onOpenDemo: () => void;
}> = ({
  environment,
  checkingEnv,
  canMessage,
  addRepoPath,
  onAddRepoPathChange,
  onSubmitAddRepo,
  onRescan,
  onAskAgent,
  onOpenDemo,
}) => {
  const { t } = useI18n();

  return (
    <div className="br-setup-wrap" style={{ maxWidth: 740 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <span className="br-setup-step">{t.noReposStep}</span>
        <span className="br-setup-ok">{t.bdReadyBadge(environment?.bdVersion ?? null)}</span>
      </div>

      <div className="br-onboarding-title" style={{ fontSize: 17 }}>
        {t.noReposTitle}
      </div>
      <div className="br-onboarding-desc">{t.noReposDesc}</div>

      <div className="br-setup-grid">
        <div className="br-setup-subcard">
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{t.initCardTitle}</div>
          <div style={{ fontSize: 12, color: 'var(--br-text-muted)' }}>{t.initCardDesc}</div>
          <CopyCommandBox command="cd your-project && bd init" />
          <CopyCommandBox command='bd create --type=epic "My first epic"' />
          {canMessage && (
            <div>
              <button
                type="button"
                className="br-btn"
                onClick={() => onAskAgent(t.askAgentInitPrompt)}
              >
                {t.askAgentInitBtn}
              </button>
            </div>
          )}
        </div>

        <div className="br-setup-subcard">
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>{t.openCardTitle}</div>
          <div style={{ fontSize: 12, color: 'var(--br-text-muted)' }}>{t.openCardDesc}</div>
          <form
            onSubmit={onSubmitAddRepo}
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            <input
              type="text"
              className="br-input"
              placeholder={t.addProjectPlaceholder}
              value={addRepoPath}
              onChange={(e) => onAddRepoPathChange(e.target.value)}
            />
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="submit" className="br-btn br-btn-primary">
                {t.openBtn}
              </button>
              <button
                type="button"
                className="br-btn"
                onClick={onRescan}
                disabled={checkingEnv}
              >
                {checkingEnv ? t.checkingEnvBtn : t.rescanBtn}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="br-onboarding-actions">
        <button type="button" className="br-btn" onClick={onOpenDemo}>
          {t.tryDemoBtn}
        </button>
      </div>

      {environment && (
        <details className="br-details">
          <summary>{t.scanRootsDetailsTitle}</summary>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
            <div style={{ fontSize: 11.5, color: 'var(--br-text-muted)' }}>
              {environment.envScanRootsSet ? t.scanRootsCustomLabel : t.scanRootsDefaultLabel}
            </div>
            <div className="br-mono" style={{ fontSize: 11, color: 'var(--br-text-faint)', wordBreak: 'break-all' }}>
              {environment.scanRoots.join(', ')}
            </div>
            <div style={{ fontSize: 11.5, color: 'var(--br-text-faint)' }}>{t.scanRootsEnvTip}</div>
          </div>
        </details>
      )}
    </div>
  );
};

export const DbErrorView: React.FC<{
  activeRepo: string | null;
  error: string;
  repos: RepoSummary[];
  canMessage: boolean;
  onRetry: () => void;
  onSwitchRepo: (repoPath: string) => void;
  onAskAgent: (prompt: string) => void;
  onOpenDemo: () => void;
}> = ({
  activeRepo,
  error,
  repos,
  canMessage,
  onRetry,
  onSwitchRepo,
  onAskAgent,
  onOpenDemo,
}) => {
  const { t } = useI18n();
  const otherRepos = repos.filter((r) => r.path !== activeRepo);

  return (
    <div className="br-setup-wrap">
      <div className="br-onboarding-title" style={{ color: 'var(--br-blocked)' }}>
        {t.dbErrorTitle}
      </div>
      <div className="br-onboarding-desc">{t.dbErrorDesc}</div>

      {activeRepo && (
        <div className="br-mono" style={{ fontSize: 11.5, color: 'var(--br-text-faint)' }}>
          {activeRepo}
        </div>
      )}

      <CopyCommandBox command="bd doctor" caption={t.dbErrorDoctorHint} />

      <details className="br-details">
        <summary>{t.dbErrorDetailsTitle}</summary>
        <pre className="br-pre" style={{ marginTop: 8, fontSize: 11.5 }}>
          {error}
        </pre>
      </details>

      <div className="br-onboarding-actions">
        <button type="button" className="br-btn br-btn-primary" onClick={onRetry}>
          {t.retryBtn}
        </button>
        {canMessage && activeRepo && (
          <button
            type="button"
            className="br-btn"
            onClick={() => onAskAgent(t.askAgentDiagnosePrompt(activeRepo, error))}
          >
            {t.askAgentDiagnoseBtn}
          </button>
        )}
        <button type="button" className="br-btn" onClick={onOpenDemo}>
          {t.tryDemoBtn}
        </button>
      </div>

      {otherRepos.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
          <div style={{ fontSize: 11.5, color: 'var(--br-text-faint)' }}>{t.switchRepoLabel}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {otherRepos.slice(0, 6).map((r) => (
              <button
                key={r.path}
                type="button"
                className="br-btn"
                onClick={() => onSwitchRepo(r.path)}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const HelpModal: React.FC<{
  open: boolean;
  environment: EnvironmentInfo | null;
  checkingEnv: boolean;
  demoMode: boolean;
  canOpenLinks: boolean;
  onClose: () => void;
  onRecheckEnv: () => void;
  onToggleDemo: () => void;
  onOpenLink: (url: string) => void;
}> = ({
  open,
  environment,
  checkingEnv,
  demoMode,
  canOpenLinks,
  onClose,
  onRecheckEnv,
  onToggleDemo,
  onOpenLink,
}) => {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div
      className="br-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="br-modal" role="dialog" aria-modal="true" aria-label={t.helpModalTitle}>
        <div className="br-modal-head">
          <span style={{ fontWeight: 700, fontSize: 14.5 }}>{t.helpModalTitle}</span>
          <button type="button" className="br-btn" onClick={onClose} aria-label={t.closeAria}>
            ✕
          </button>
        </div>

        <div className="br-modal-body">
          <div className="br-drawer-block">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="br-drawer-label">{t.helpEnvSection}</span>
              <button
                type="button"
                className="br-btn"
                onClick={onRecheckEnv}
                disabled={checkingEnv}
              >
                {checkingEnv ? t.checkingEnvBtn : t.checkAgainBtn}
              </button>
            </div>
            <div className="br-setup-subcard" style={{ gap: 6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'var(--br-text-faint)' }}>{t.helpOsLabel}</span>
                <span className="br-mono">{environment?.platform ?? '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                <span style={{ color: 'var(--br-text-faint)' }}>{t.helpBdLabel}</span>
                <span className="br-mono">
                  {environment
                    ? environment.bdInstalled
                      ? environment.bdVersion ?? 'installed'
                      : t.helpBdMissing
                    : '—'}
                </span>
              </div>
              {environment && environment.scanRoots.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11.5 }}>
                  <span style={{ color: 'var(--br-text-faint)' }}>{t.helpScanRootsLabel}</span>
                  <span className="br-mono" style={{ wordBreak: 'break-all', color: 'var(--br-text-muted)' }}>
                    {environment.scanRoots.join(', ')}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="br-drawer-block">
            <span className="br-drawer-label">{t.helpControlsSection}</span>
            <div className="br-setup-subcard" style={{ gap: 6 }}>
              <div className="br-kbd-row">
                <span>{t.helpCtrlZoom}</span>
                <span className="br-kbd">{t.helpCtrlZoomKeys}</span>
              </div>
              <div className="br-kbd-row">
                <span>{t.helpCtrlPan}</span>
                <span className="br-kbd">{t.helpCtrlPanKeys}</span>
              </div>
              <div className="br-kbd-row">
                <span>{t.helpCtrlPin}</span>
                <span className="br-kbd">{t.helpCtrlPinKeys}</span>
              </div>
              <div className="br-kbd-row">
                <span>{t.helpCtrlDrawer}</span>
                <span className="br-kbd">{t.helpCtrlDrawerKeys}</span>
              </div>
              <div className="br-kbd-row">
                <span>{t.helpCtrlSearch}</span>
                <span className="br-kbd">{t.helpCtrlSearchKeys}</span>
              </div>
            </div>
          </div>

          <div className="br-drawer-block">
            <span className="br-drawer-label">{t.helpLinksSection}</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button
                type="button"
                className={`br-btn ${demoMode ? 'br-btn-active' : 'br-btn-primary'}`}
                onClick={() => {
                  onToggleDemo();
                  onClose();
                }}
              >
                {demoMode ? t.exitDemoBtn : t.tryDemoBtn}
              </button>
              {canOpenLinks && (
                <>
                  <button
                    type="button"
                    className="br-btn"
                    onClick={() => onOpenLink(BEADS_DOCS_URL)}
                  >
                    {t.beadsDocsBtn}
                  </button>
                  <button
                    type="button"
                    className="br-btn"
                    onClick={() => onOpenLink(RADAR_REPO_URL)}
                  >
                    {t.helpRadarRepoBtn}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
