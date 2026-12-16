import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { EpicView } from './components/EpicView.js';
import { IssueDrawer } from './components/IssueDrawer.js';
import { PortfolioView } from './components/PortfolioView.js';
import {
  BdNotFoundView,
  DbErrorView,
  HelpModal,
  NoReposView,
} from './components/SetupViews.js';
import { EpicSkeleton, PortfolioSkeleton } from './components/Skeletons.js';
import { getDemoEpicView, getDemoIssueDetail, getDemoPortfolio } from './demoData.js';
import { detectLocale, I18nProvider, LOCALE_OPTIONS, useI18n } from './i18n.js';
import type {
  BdIssueDetail,
  DepthMode,
  EnvironmentInfo,
  EpicRadarView,
  Locale,
  PortfolioSummary,
  RadarErrorCode,
  RadarPayload,
  RadarPrefs,
  RepoSummary,
} from './types.js';

interface StandaloneWebConfig {
  initialRepo?: string | null;
}

function getStandaloneWebConfig(): StandaloneWebConfig | null {
  if (typeof window === 'undefined') return null;
  const cfg = (window as unknown as { __BEADS_RADAR_WEB__?: StandaloneWebConfig }).__BEADS_RADAR_WEB__;
  return cfg && typeof cfg === 'object' ? cfg : null;
}

interface WebLaunchParams {
  demo: boolean;
  lang?: Locale;
  theme?: 'light' | 'dark';
  view?: 'cards' | 'treemap' | 'table';
  epic?: string;
}

function parseWebLaunchParams(): WebLaunchParams {
  if (typeof window === 'undefined') return { demo: false };
  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang');
  const supported =
    langParam && LOCALE_OPTIONS.some((o) => o.code === langParam)
      ? (langParam as Locale)
      : undefined;
  const themeParam = params.get('theme');
  const theme = themeParam === 'dark' || themeParam === 'light' ? themeParam : undefined;
  const viewParam = params.get('view');
  const view =
    viewParam === 'cards' || viewParam === 'treemap' || viewParam === 'table'
      ? viewParam
      : undefined;
  const epicParam = params.get('epic')?.trim() || undefined;
  return {
    demo: params.get('demo') === '1',
    lang: supported,
    theme,
    view,
    epic: epicParam,
  };
}

function applyThemeContext(ctx: {
  theme?: 'light' | 'dark';
  styles?: { variables?: Parameters<typeof applyHostStyleVariables>[0] };
}) {
  if (ctx.theme) {
    applyDocumentTheme(ctx.theme);
  }
  if (ctx.styles?.variables) {
    applyHostStyleVariables(ctx.styles.variables);
  }
}

class ToolError extends Error {
  readonly errorCode?: RadarErrorCode;
  readonly environment?: EnvironmentInfo;
  constructor(message: string, errorCode?: RadarErrorCode, environment?: EnvironmentInfo) {
    super(message);
    this.errorCode = errorCode;
    this.environment = environment;
  }
}

function inferErrorCode(err: unknown): RadarErrorCode | null {
  if (err && typeof err === 'object' && 'errorCode' in err) {
    const code = (err as { errorCode?: unknown }).errorCode;
    if (
      code === 'bd_not_found' ||
      code === 'no_repos' ||
      code === 'db_error' ||
      code === 'unknown'
    ) {
      return code;
    }
  }
  const msg = err instanceof Error ? err.message : String(err ?? '');
  if (/spawn\s+bd(\.exe)?\s+ENOENT|ENOENT.*bd/i.test(msg)) {
    return 'bd_not_found';
  }
  return null;
}

interface RadarInnerProps {
  connected: boolean;
  loading: boolean;
  syncing: boolean;
  checkingEnv: boolean;
  demoMode: boolean;
  showHelp: boolean;
  setShowHelp: React.Dispatch<React.SetStateAction<boolean>>;
  environment: EnvironmentInfo | null;
  error: string | null;
  errorCode: RadarErrorCode | null;
  warning: string | null;
  mode: 'portfolio' | 'epic';
  setMode: React.Dispatch<React.SetStateAction<'portfolio' | 'epic'>>;
  epicSubTab: 'dag' | 'chains';
  setEpicSubTab: React.Dispatch<React.SetStateAction<'dag' | 'chains'>>;
  repos: RepoSummary[];
  activeRepo: string | null;
  portfolio: PortfolioSummary | null;
  epicView: EpicRadarView | null;
  prefs: RadarPrefs;
  generatedAt: string | null;
  canMessage: boolean;
  canUpdateContext: boolean;
  canOpenLinks: boolean;
  initialViewMode?: 'cards' | 'treemap' | 'table';
  showAddRepo: boolean;
  setShowAddRepo: React.Dispatch<React.SetStateAction<boolean>>;
  addRepoPath: string;
  setAddRepoPath: React.Dispatch<React.SetStateAction<string>>;
  pinnedNodeId: string | null;
  setPinnedNodeId: React.Dispatch<React.SetStateAction<string | null>>;
  selectedIssueId: string | null;
  setSelectedIssueId: React.Dispatch<React.SetStateAction<string | null>>;
  issueDetail: BdIssueDetail | null;
  detailLoading: boolean;
  detailError: string | null;
  onRepoChange: (nextRepo: string) => Promise<void>;
  onAddRepo: (e: React.FormEvent) => Promise<void>;
  onUpdatePrefs: (patch: Partial<RadarPrefs>) => Promise<void>;
  onRefresh: () => Promise<void>;
  onCheckEnvironment: (forceScan?: boolean) => Promise<void>;
  onOpenHelp: () => void;
  onToggleDemo: () => void;
  onAskAgent: (prompt: string) => Promise<void>;
  onOpenLink: (url: string) => Promise<void>;
  onLoadPortfolio: (repoPath: string, includeClosed: boolean, forceRefresh?: boolean) => Promise<void>;
  onOpenEpic: (
    epicId: string,
    focusIssueId?: string,
    depthModeOverride?: DepthMode,
    forceRefresh?: boolean,
  ) => Promise<void>;
  onSendToContext: (detail: BdIssueDetail) => Promise<void>;
}

const RadarShell: React.FC<RadarInnerProps> = ({
  connected,
  loading,
  syncing,
  checkingEnv,
  demoMode,
  showHelp,
  setShowHelp,
  environment,
  error,
  errorCode,
  warning,
  mode,
  setMode,
  epicSubTab,
  setEpicSubTab,
  repos,
  activeRepo,
  portfolio,
  epicView,
  prefs,
  generatedAt,
  canMessage,
  canUpdateContext,
  canOpenLinks,
  initialViewMode,
  showAddRepo,
  setShowAddRepo,
  addRepoPath,
  setAddRepoPath,
  pinnedNodeId,
  setPinnedNodeId,
  selectedIssueId,
  setSelectedIssueId,
  issueDetail,
  detailLoading,
  detailError,
  onRepoChange,
  onAddRepo,
  onUpdatePrefs,
  onRefresh,
  onCheckEnvironment,
  onOpenHelp,
  onToggleDemo,
  onAskAgent,
  onOpenLink,
  onLoadPortfolio,
  onOpenEpic,
  onSendToContext,
}) => {
  const { locale, setLocale, t, formatClockTime } = useI18n();
  const isDagFill = mode === 'epic' && Boolean(epicView) && epicSubTab === 'dag';

  const showBdNotFound = !demoMode && !loading && errorCode === 'bd_not_found';
  const showNoRepos =
    !demoMode &&
    !loading &&
    !portfolio &&
    !epicView &&
    !showBdNotFound &&
    (errorCode === 'no_repos' || (connected && repos.length === 0 && !error));
  const showDbError =
    !demoMode &&
    !loading &&
    !portfolio &&
    !epicView &&
    !showBdNotFound &&
    !showNoRepos &&
    Boolean(error);

  return (
    <div className={isDagFill ? 'br-shell br-dag-fill' : 'br-shell'}>
      <header className="br-topbar">
        <div className="br-brand">
          <span className="br-brand-dot" />
          <span>Beads Radar</span>
          {epicView && (
            <div className="br-seg" style={{ marginLeft: 8 }}>
              <button
                type="button"
                className={`br-seg-btn ${mode === 'portfolio' ? 'active' : ''}`}
                onClick={() => {
                  setMode('portfolio');
                  if (!demoMode && activeRepo && !portfolio) {
                    void onLoadPortfolio(activeRepo, Boolean(prefs.includeClosed), false);
                  }
                }}
              >
                {t.overviewBtn}
              </button>
              <button
                type="button"
                className={`br-seg-btn ${mode === 'epic' ? 'active' : ''}`}
                onClick={() => setMode('epic')}
              >
                {t.mapPrefix} {epicView.epic.id}
              </button>
            </div>
          )}
        </div>

        <div className="br-controls">
          {!demoMode && repos.length > 0 && (
            <select
              className="br-select"
              value={activeRepo ?? ''}
              onChange={(e) => void onRepoChange(e.target.value)}
              aria-label={t.repoSelectAria}
            >
              {repos.map((r) => (
                <option key={r.path} value={r.path}>
                  {r.name}{' '}
                  {!r.healthy
                    ? t.repoDbErrorOption
                    : r.countsPending
                      ? ''
                      : t.repoSummaryOption(r.openEpics, r.activeTasks)}
                </option>
              ))}
            </select>
          )}

          {!demoMode && (
            <>
              <button
                type="button"
                className="br-btn"
                onClick={() => setShowAddRepo((v) => !v)}
                title={t.addProjectTitle}
              >
                {t.addProjectBtn}
              </button>

              <button
                type="button"
                className={`br-btn ${prefs.autoRefresh ? 'br-btn-active' : ''}`}
                onClick={() => void onUpdatePrefs({ autoRefresh: !prefs.autoRefresh })}
                title={t.autoTitle}
              >
                {prefs.autoRefresh ? t.autoActiveBtn : t.autoBtn}
              </button>

              <button
                type="button"
                className="br-btn"
                onClick={() => void onRefresh()}
                disabled={loading || syncing || !activeRepo}
              >
                {loading ? t.refreshingBtn : syncing ? t.syncingBtn : t.refreshBtn}
              </button>
            </>
          )}

          <select
            className="br-select br-lang-select"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            title={t.langToggleTitle}
            aria-label={t.langToggleTitle}
          >
            {LOCALE_OPTIONS.map((opt) => (
              <option key={opt.code} value={opt.code}>
                {opt.short} · {opt.nativeName}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={`br-btn ${showHelp ? 'br-btn-active' : ''}`}
            onClick={onOpenHelp}
            title={t.helpBtnTitle}
            aria-label={t.helpBtnTitle}
          >
            ?
          </button>

          {!demoMode && generatedAt && (
            <span
              style={{ fontSize: 11, color: 'var(--br-text-faint)' }}
              title={t.generatedAtTooltip}
            >
              {formatClockTime(generatedAt)}
            </span>
          )}
        </div>
      </header>
      {demoMode && (
        <div className="br-demo-banner">
          <span>{t.demoBannerText}</span>
          <button type="button" className="br-btn" onClick={onToggleDemo}>
            {t.exitDemoBtn}
          </button>
        </div>
      )}
      {!demoMode && syncing && !loading && <div className="br-sync-bar" aria-hidden="true" />}

      <main className="br-main">
        {!demoMode && showAddRepo && !showNoRepos && (
          <form
            onSubmit={onAddRepo}
            className="br-section"
            style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}
          >
            <input
              type="text"
              className="br-input"
              style={{ flex: 1, minWidth: 260 }}
              placeholder={t.addProjectPlaceholder}
              value={addRepoPath}
              onChange={(e) => setAddRepoPath(e.target.value)}
            />
            <button type="submit" className="br-btn br-btn-primary">
              {t.openBtn}
            </button>
            <button type="button" className="br-btn" onClick={() => setShowAddRepo(false)}>
              {t.cancelBtn}
            </button>
          </form>
        )}

        {!demoMode && error && !showBdNotFound && !showNoRepos && !showDbError && (
          <div className="br-banner-error">{error}</div>
        )}
        {!demoMode && warning && !error && (
          <div className="br-banner-warn">{t.cachedWarning(warning)}</div>
        )}

        {!demoMode && loading && mode === 'portfolio' && !portfolio && (
          <PortfolioSkeleton connected={connected} />
        )}
        {!demoMode && loading && mode === 'epic' && !epicView && (
          <EpicSkeleton connected={connected} />
        )}

        {showBdNotFound && (
          <BdNotFoundView
            environment={environment}
            error={error}
            checkingEnv={checkingEnv}
            canMessage={canMessage}
            canOpenLinks={canOpenLinks}
            onCheckAgain={() => void onCheckEnvironment(true)}
            onAskAgent={(prompt) => void onAskAgent(prompt)}
            onOpenDemo={onToggleDemo}
            onOpenLink={(url) => void onOpenLink(url)}
          />
        )}

        {showNoRepos && (
          <NoReposView
            environment={environment}
            checkingEnv={checkingEnv}
            canMessage={canMessage}
            addRepoPath={addRepoPath}
            onAddRepoPathChange={setAddRepoPath}
            onSubmitAddRepo={(e) => void onAddRepo(e)}
            onRescan={() => void onCheckEnvironment(true)}
            onAskAgent={(prompt) => void onAskAgent(prompt)}
            onOpenDemo={onToggleDemo}
          />
        )}

        {showDbError && error && (
          <DbErrorView
            activeRepo={activeRepo}
            error={error}
            repos={repos}
            canMessage={canMessage}
            onRetry={() => void onRefresh()}
            onSwitchRepo={(repoPath) => void onRepoChange(repoPath)}
            onAskAgent={(prompt) => void onAskAgent(prompt)}
            onOpenDemo={onToggleDemo}
          />
        )}

        {!demoMode &&
          !loading &&
          !portfolio &&
          !epicView &&
          !error &&
          !showBdNotFound &&
          !showNoRepos && (
            <div className="br-empty">
              {connected ? t.emptyNoData : t.emptyConnecting}
            </div>
          )}

        {mode === 'portfolio' && portfolio && (
          <PortfolioView
            portfolio={portfolio}
            includeClosed={Boolean(prefs.includeClosed)}
            canMessage={!demoMode && canMessage}
            initialViewMode={initialViewMode}
            onToggleIncludeClosed={(next) => {
              if (demoMode) {
                setPrefsLocalIncludeClosed(next);
              } else {
                void onUpdatePrefs({ includeClosed: next });
                if (activeRepo) {
                  void onLoadPortfolio(activeRepo, next, false);
                }
              }
            }}
            onOpenEpic={(epicId, focusId) => void onOpenEpic(epicId, focusId)}
            onOpenIssue={(issueId) => setSelectedIssueId(issueId)}
            onAskAgent={(prompt) => void onAskAgent(prompt)}
          />
        )}

        {mode === 'epic' && epicView && (
          <EpicView
            epicView={epicView}
            subTab={epicSubTab}
            onSubTabChange={setEpicSubTab}
            pinnedNodeId={pinnedNodeId}
            showSoftEdges={Boolean(prefs.showSoftEdges)}
            onBackToPortfolio={() => {
              setMode('portfolio');
              if (!demoMode && activeRepo && !portfolio) {
                void onLoadPortfolio(activeRepo, Boolean(prefs.includeClosed), false);
              }
            }}
            onOpenEpic={(epicId, focusId, depthMode) =>
              void onOpenEpic(epicId, focusId, depthMode)
            }
            onPinNode={(nodeId) => setPinnedNodeId(nodeId)}
            onOpenDrawer={(nodeId) => setSelectedIssueId(nodeId)}
            onToggleSoftEdges={(next) => void onUpdatePrefs({ showSoftEdges: next })}
          />
        )}
      </main>

      <IssueDrawer
        issueId={selectedIssueId}
        detail={issueDetail}
        loading={detailLoading}
        error={detailError}
        canMessage={!demoMode && canMessage}
        canUpdateContext={!demoMode && canUpdateContext}
        onClose={() => setSelectedIssueId(null)}
        onSelectIssue={(id) => setSelectedIssueId(id)}
        onOpenAsEpic={(id) => void onOpenEpic(id)}
        onSendToContext={(d) => void onSendToContext(d)}
        onDiscussInChat={(d) =>
          void onAskAgent(t.discussPrompt(d.id, d.title, d.effectiveStatus))
        }
      />

      <HelpModal
        open={showHelp}
        environment={environment}
        checkingEnv={checkingEnv}
        demoMode={demoMode}
        canOpenLinks={canOpenLinks}
        onClose={() => setShowHelp(false)}
        onRecheckEnv={() => void onCheckEnvironment(true)}
        onToggleDemo={onToggleDemo}
        onOpenLink={(url) => void onOpenLink(url)}
      />
    </div>
  );

  function setPrefsLocalIncludeClosed(next: boolean) {
    void onUpdatePrefs({ includeClosed: next });
  }
};

export const AppRoot: React.FC = () => {
  const webConfigRef = useRef<StandaloneWebConfig | null>(getStandaloneWebConfig());
  const webParamsRef = useRef<WebLaunchParams>(parseWebLaunchParams());
  const isStandaloneWeb = webConfigRef.current !== null;

  const appRef = useRef<App | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [checkingEnv, setCheckingEnv] = useState(false);
  const [demoMode, setDemoMode] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [environment, setEnvironment] = useState<EnvironmentInfo | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<RadarErrorCode | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [hostLocale, setHostLocale] = useState<string | undefined>(() =>
    webParamsRef.current.lang ?? (typeof navigator !== 'undefined' ? navigator.language : undefined),
  );

  const [mode, setMode] = useState<'portfolio' | 'epic'>('portfolio');
  const [epicSubTab, setEpicSubTab] = useState<'dag' | 'chains'>('dag');
  const [repos, setRepos] = useState<RepoSummary[]>([]);
  const [activeRepo, setActiveRepo] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [epicView, setEpicView] = useState<EpicRadarView | null>(null);
  const [prefs, setPrefs] = useState<RadarPrefs>(() => ({
    includeClosed: false,
    depthMode: 'auto',
    autoRefresh: false,
    showSoftEdges: false,
    ...(webParamsRef.current.lang ? { locale: webParamsRef.current.lang } : {}),
  }));
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  const [canMessage, setCanMessage] = useState(false);
  const [canUpdateContext, setCanUpdateContext] = useState(false);
  const [canOpenLinks, setCanOpenLinks] = useState(false);

  const [showAddRepo, setShowAddRepo] = useState(false);
  const [addRepoPath, setAddRepoPath] = useState('');

  const [pinnedNodeId, setPinnedNodeId] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [issueDetail, setIssueDetail] = useState<BdIssueDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const userSelectedLocaleRef = useRef<Locale | null>(webParamsRef.current.lang ?? null);
  const currentEpicIdRef = useRef<string | null>(null);
  currentEpicIdRef.current = mode === 'epic' ? (epicView?.epic.id ?? null) : null;
  const effectiveLocale = prefs.locale ?? detectLocale(hostLocale);

  const mergeRepoSummary = useCallback((summary?: RepoSummary) => {
    if (!summary) return;
    setRepos((prev) => {
      const idx = prev.findIndex((r) => r.path === summary.path);
      if (idx === -1) return [summary, ...prev];
      const next = [...prev];
      next[idx] = summary;
      return next;
    });
  }, []);

  const callTool = useCallback(
    async <T,>(name: string, args: Record<string, unknown>): Promise<T> => {
      if (isStandaloneWeb) {
        const resp = await fetch('/api/tool', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, arguments: args }),
        });
        const result = (await resp.json().catch(() => ({}))) as {
          content?: Array<{ type: string; text?: string }>;
          structuredContent?: unknown;
          isError?: boolean;
          error?: string;
        };
        if (!resp.ok || result.isError) {
          const structured = result.structuredContent as
            | { error?: string; errorCode?: RadarErrorCode; environment?: EnvironmentInfo }
            | undefined;
          const msg =
            structured?.error ??
            result.error ??
            result.content?.find((c) => c.type === 'text')?.text ??
            `Tool ${name} failed (${resp.status})`;
          throw new ToolError(msg, structured?.errorCode, structured?.environment);
        }
        return (result.structuredContent ?? {}) as T;
      }

      const app = appRef.current;
      if (!app) throw new Error('MCP App bridge is not ready');
      const result = await app.callServerTool({ name, arguments: args });
      if (result.isError) {
        const structured = result.structuredContent as
          | { error?: string; errorCode?: RadarErrorCode; environment?: EnvironmentInfo }
          | undefined;
        const msg =
          structured?.error ??
          result.content?.find((c) => c.type === 'text')?.text ??
          `Tool ${name} failed`;
        throw new ToolError(msg, structured?.errorCode, structured?.environment);
      }
      return (result.structuredContent ?? {}) as T;
    },
    [isStandaloneWeb],
  );

  const silentRefresh = useCallback(
    async (
      repoPath: string,
      targetMode: 'portfolio' | 'epic',
      epicId?: string,
      depthMode?: DepthMode,
      includeClosed?: boolean,
    ) => {
      setSyncing(true);
      try {
        if (targetMode === 'epic' && epicId) {
          const res = await callTool<{
            activeRepo: string;
            epicView: EpicRadarView;
            repoSummary?: RepoSummary;
            warning?: string;
            generatedAt: string;
          }>('app_get_epic', {
            workspaceRoot: repoPath,
            epicId,
            depthMode: depthMode ?? 'auto',
            forceRefresh: true,
          });
          setActiveRepo(res.activeRepo);
          setEpicView(res.epicView);
          setGeneratedAt(res.generatedAt);
          setWarning(res.warning ?? null);
          mergeRepoSummary(res.repoSummary);
        } else {
          const res = await callTool<{
            activeRepo: string;
            portfolio: PortfolioSummary;
            repoSummary?: RepoSummary;
            warning?: string;
            generatedAt: string;
          }>('app_get_portfolio', {
            workspaceRoot: repoPath,
            includeClosed: Boolean(includeClosed),
            forceRefresh: true,
          });
          setActiveRepo(res.activeRepo);
          setPortfolio(res.portfolio);
          setGeneratedAt(res.generatedAt);
          setWarning(res.warning ?? null);
          mergeRepoSummary(res.repoSummary);
        }
      } catch {
        // silent background sync failed; keep showing cached view
      } finally {
        setSyncing(false);
      }
    },
    [callTool, mergeRepoSummary],
  );

  const loadPortfolio = useCallback(
    async (repoPath: string, includeClosed: boolean, forceRefresh = false) => {
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setWarning(null);
      try {
        const res = await callTool<{
          activeRepo: string;
          portfolio: PortfolioSummary;
          repoSummary?: RepoSummary;
          warning?: string;
          generatedAt: string;
        }>('app_get_portfolio', {
          workspaceRoot: repoPath,
          includeClosed,
          forceRefresh,
        });
        setActiveRepo(res.activeRepo);
        setPortfolio(res.portfolio);
        setGeneratedAt(res.generatedAt);
        setWarning(res.warning ?? null);
        mergeRepoSummary(res.repoSummary);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setErrorCode(inferErrorCode(err));
        if (err instanceof ToolError && err.environment) {
          setEnvironment(err.environment);
        }
      } finally {
        setLoading(false);
      }
    },
    [callTool, mergeRepoSummary],
  );

  const openEpic = useCallback(
    async (
      epicId: string,
      focusIssueId?: string,
      depthModeOverride?: DepthMode,
      forceRefresh = false,
      repoOverride?: string,
    ) => {
      if (demoMode) {
        const depth = depthModeOverride ?? prefs.depthMode ?? 'auto';
        setEpicView(getDemoEpicView(effectiveLocale, epicId, depth));
        setMode('epic');
        setSelectedIssueId(null);
        setIssueDetail(null);
        setPinnedNodeId(focusIssueId ?? null);
        return;
      }

      const targetRepo = repoOverride ?? activeRepo;
      if (!targetRepo) return;
      if (currentEpicIdRef.current !== epicId) {
        setMode('epic');
        setEpicView(null);
        setSelectedIssueId(null);
        setIssueDetail(null);
      }
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setWarning(null);
      try {
        const res = await callTool<{
          activeRepo: string;
          epicView: EpicRadarView;
          repoSummary?: RepoSummary;
          warning?: string;
          generatedAt: string;
        }>('app_get_epic', {
          workspaceRoot: targetRepo,
          epicId,
          depthMode: depthModeOverride ?? prefs.depthMode ?? 'auto',
          forceRefresh,
        });
        setActiveRepo(res.activeRepo);
        setEpicView(res.epicView);
        setMode('epic');
        setGeneratedAt(res.generatedAt);
        setWarning(res.warning ?? null);
        mergeRepoSummary(res.repoSummary);
        setSelectedIssueId(null);
        setIssueDetail(null);
        setPinnedNodeId(focusIssueId ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setErrorCode(inferErrorCode(err));
        if (err instanceof ToolError && err.environment) {
          setEnvironment(err.environment);
        }
      } finally {
        setLoading(false);
      }
    },
    [demoMode, effectiveLocale, activeRepo, callTool, mergeRepoSummary, prefs.depthMode],
  );

  const handleCheckEnvironment = useCallback(
    async (forceScan = true) => {
      if (!isStandaloneWeb && !appRef.current) return;
      setCheckingEnv(true);
      try {
        const res = await callTool<{
          environment: EnvironmentInfo;
          repos: RepoSummary[];
        }>('app_check_environment', { forceScan });
        setEnvironment(res.environment);
        setRepos(res.repos ?? []);
        if (!res.environment.bdInstalled) {
          setErrorCode('bd_not_found');
          setError(res.environment.bdError ?? 'bd CLI not found in PATH');
          return;
        }
        const target =
          res.repos.find((r) => r.path === activeRepo) ??
          res.repos.find((r) => r.healthy) ??
          res.repos[0];
        if (target && !demoMode) {
          setError(null);
          setErrorCode(null);
          await loadPortfolio(target.path, Boolean(prefs.includeClosed), true);
        } else if (!demoMode) {
          setError('No Beads (.beads) repositories were found.');
          setErrorCode('no_repos');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
      } finally {
        setCheckingEnv(false);
      }
    },
    [callTool, activeRepo, demoMode, loadPortfolio, prefs.includeClosed],
  );

  const handleToggleDemo = useCallback(() => {
    if (demoMode) {
      setDemoMode(false);
      setPortfolio(null);
      setEpicView(null);
      setMode('portfolio');
      setPinnedNodeId(null);
      setSelectedIssueId(null);
      setIssueDetail(null);
      setError(null);
      setErrorCode(null);
      if (activeRepo) {
        void loadPortfolio(activeRepo, Boolean(prefs.includeClosed), false);
      } else {
        void handleCheckEnvironment(false);
      }
      return;
    }

    setDemoMode(true);
    setShowAddRepo(false);
    setError(null);
    setErrorCode(null);
    setWarning(null);
    setLoading(false);
    setPinnedNodeId(null);
    setSelectedIssueId(null);
    setIssueDetail(null);
    setMode('portfolio');
    setPortfolio(getDemoPortfolio(effectiveLocale, Boolean(prefs.includeClosed)));
    setEpicView(null);
  }, [demoMode, activeRepo, prefs.includeClosed, effectiveLocale, loadPortfolio, handleCheckEnvironment]);

  const applyPayload = useCallback(
    (payload: RadarPayload) => {
      setDemoMode(false);
      setRepos(payload.repos ?? []);
      setActiveRepo(payload.activeRepo ?? null);
      setPortfolio(payload.portfolio ?? null);
      setEpicView(payload.epicView ?? null);
      const nextMode = payload.epicView
        ? 'epic'
        : payload.mode === 'epic'
          ? 'epic'
          : 'portfolio';
      setMode(nextMode);
      if (payload.prefs) {
        const incomingPrefs = payload.prefs;
        setPrefs((prev) => ({
          ...prev,
          ...incomingPrefs,
          locale: userSelectedLocaleRef.current ?? incomingPrefs.locale ?? prev.locale,
        }));
      }
      if (payload.environment) {
        setEnvironment(payload.environment);
      }
      setGeneratedAt(payload.generatedAt ?? new Date().toISOString());
      setError(payload.error ?? null);
      setErrorCode(payload.errorCode ?? null);
      setWarning(payload.warning ?? null);

      if (payload.pendingLoad && payload.activeRepo && !payload.error) {
        setLoading(true);
        if (nextMode === 'epic' && payload.requestedEpicId) {
          void openEpic(
            payload.requestedEpicId,
            undefined,
            payload.prefs?.depthMode,
            true,
            payload.activeRepo,
          );
        } else {
          void loadPortfolio(payload.activeRepo, Boolean(payload.prefs?.includeClosed), true);
        }
        return;
      }

      setLoading(false);

      if (payload.isStale && payload.activeRepo && !payload.error) {
        void silentRefresh(
          payload.activeRepo,
          nextMode,
          payload.epicView?.epic.id,
          payload.epicView?.depthModeRequested ?? payload.prefs?.depthMode,
          payload.prefs?.includeClosed,
        );
      }
    },
    [silentRefresh, openEpic, loadPortfolio],
  );

  // Recompute demo views cleanly whenever locale or includeClosed changes in demo mode
  useEffect(() => {
    if (!demoMode) return;
    setPortfolio(getDemoPortfolio(effectiveLocale, Boolean(prefs.includeClosed)));
    setEpicView((cur) =>
      cur
        ? getDemoEpicView(effectiveLocale, cur.epic.id, cur.depthModeRequested)
        : null,
    );
    if (selectedIssueId) {
      setIssueDetail(getDemoIssueDetail(effectiveLocale, selectedIssueId));
    }
  }, [demoMode, effectiveLocale, prefs.includeClosed, selectedIssueId]);

  const applyPayloadRef = useRef(applyPayload);
  applyPayloadRef.current = applyPayload;

  useEffect(() => {
    if (isStandaloneWeb) {
      const launch = webParamsRef.current;
      const media =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
          ? window.matchMedia('(prefers-color-scheme: dark)')
          : null;
      const resolvedTheme = launch.theme ?? (media?.matches ? 'dark' : 'light');
      applyDocumentTheme(resolvedTheme);

      const handleMediaChange = (e: MediaQueryListEvent) => {
        if (!launch.theme) {
          applyDocumentTheme(e.matches ? 'dark' : 'light');
        }
      };
      media?.addEventListener('change', handleMediaChange);

      setConnected(true);
      setCanMessage(false);
      setCanUpdateContext(false);
      setCanOpenLinks(true);

      let disposed = false;
      if (launch.demo) {
        const initLocale = launch.lang ?? detectLocale(navigator.language);
        setDemoMode(true);
        setLoading(false);
        setPortfolio(getDemoPortfolio(initLocale, false));
        if (launch.epic) {
          try {
            setEpicView(getDemoEpicView(initLocale, launch.epic, 'auto'));
            setMode('epic');
          } catch {
            // fallback to portfolio if unknown demo epic
          }
        }
      } else {
        const initArgs: Record<string, unknown> = {};
        if (webConfigRef.current?.initialRepo) {
          initArgs.workspaceRoot = webConfigRef.current.initialRepo;
        }
        if (launch.epic) {
          initArgs.epicId = launch.epic;
        }
        callTool<RadarPayload>('open_beads_radar', initArgs)
          .then((payload) => {
            if (!disposed) {
              applyPayloadRef.current(payload);
            }
          })
          .catch((err) => {
            if (!disposed) {
              setLoading(false);
              setError(err instanceof Error ? err.message : String(err));
              setErrorCode(inferErrorCode(err));
            }
          });
      }

      return () => {
        disposed = true;
        media?.removeEventListener('change', handleMediaChange);
      };
    }

    const app = new App({ name: 'Beads Radar', version: '1.1.0' }, {}, { autoResize: false });
    appRef.current = app;

    app.ontoolinput = () => {
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setWarning(null);
    };

    app.ontoolresult = (result) => {
      if (result?.structuredContent) {
        applyPayloadRef.current(result.structuredContent as unknown as RadarPayload);
      } else {
        setLoading(false);
      }
    };

    app.ontoolcancelled = (params) => {
      setLoading(false);
      setError(`Cancelled: ${params?.reason ?? 'cancelled'}`);
    };

    app.onhostcontextchanged = (ctx) => {
      applyThemeContext(ctx);
      if (ctx.locale) {
        setHostLocale(ctx.locale);
      }
    };

    let disposed = false;
    let cleanupAutoResize: (() => void) | undefined;
    app
      .connect()
      .then(() => {
        if (disposed) return;
        setConnected(true);
        const ctx = app.getHostContext();
        if (ctx) {
          applyThemeContext(ctx);
          if (ctx.locale) {
            setHostLocale(ctx.locale);
          }
          const dims = ctx.containerDimensions;
          if (dims && 'maxHeight' in dims && dims.maxHeight !== undefined) {
            cleanupAutoResize = app.setupSizeChangedNotifications();
          }
        }
        const caps = app.getHostCapabilities();
        setCanMessage(Boolean(caps?.message));
        setCanUpdateContext(Boolean(caps?.updateModelContext));
        setCanOpenLinks(Boolean(caps?.openLinks));
      })
      .catch((err) => {
        if (disposed) return;
        setLoading(false);
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      disposed = true;
      cleanupAutoResize?.();
    };
  }, [isStandaloneWeb, callTool]);

  const handleRefresh = useCallback(async () => {
    if (demoMode) return;
    if (!activeRepo) {
      await handleCheckEnvironment(true);
      return;
    }
    if (mode === 'epic' && epicView) {
      await openEpic(epicView.epic.id, selectedIssueId ?? undefined, epicView.depthModeRequested, true);
    } else {
      await loadPortfolio(activeRepo, Boolean(prefs.includeClosed), true);
    }
  }, [
    demoMode,
    activeRepo,
    mode,
    epicView,
    selectedIssueId,
    openEpic,
    loadPortfolio,
    prefs.includeClosed,
    handleCheckEnvironment,
  ]);

  useEffect(() => {
    if (demoMode || !prefs.autoRefresh || !connected || !activeRepo) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void handleRefresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [demoMode, prefs.autoRefresh, connected, activeRepo, handleRefresh]);

  useEffect(() => {
    if (!selectedIssueId) {
      setIssueDetail(null);
      setDetailError(null);
      return;
    }
    if (demoMode) {
      setDetailLoading(false);
      setDetailError(null);
      setIssueDetail(getDemoIssueDetail(effectiveLocale, selectedIssueId));
      return;
    }
    if (!activeRepo) return;
    let cancelled = false;
    setDetailLoading(true);
    setDetailError(null);
    callTool<{ detail: BdIssueDetail }>('app_get_issue_detail', {
      workspaceRoot: activeRepo,
      issueId: selectedIssueId,
    })
      .then((res) => {
        if (!cancelled) {
          setIssueDetail(res.detail);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setDetailError(err instanceof Error ? err.message : String(err));
        }
      })
      .finally(() => {
        if (!cancelled) {
          setDetailLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [selectedIssueId, demoMode, effectiveLocale, activeRepo, callTool]);

  const handleRepoChange = async (nextRepo: string) => {
    const selected = repos.find((r) => r.path === nextRepo);
    const shouldForce = Boolean(selected && (!selected.healthy || selected.countsPending));
    setPinnedNodeId(null);
    setSelectedIssueId(null);
    setIssueDetail(null);
    setPortfolio(null);
    setEpicView(null);
    setMode('portfolio');
    await loadPortfolio(nextRepo, Boolean(prefs.includeClosed), shouldForce);
  };

  const handleAddRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = addRepoPath.trim();
    if (!trimmed) return;
    setError(null);
    setErrorCode(null);
    try {
      const res = await callTool<{ repos: RepoSummary[] }>('app_list_repos', {
        addPath: trimmed,
        forceRefresh: true,
      });
      setRepos(res.repos);
      setShowAddRepo(false);
      setAddRepoPath('');
      await handleRepoChange(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setErrorCode(inferErrorCode(err));
    }
  };

  const updatePrefs = async (patch: Partial<RadarPrefs>) => {
    if (patch.locale) {
      userSelectedLocaleRef.current = patch.locale;
    }
    setPrefs((prev) => ({ ...prev, ...patch }));
    if (demoMode && patch.locale === undefined && patch.showSoftEdges === undefined) {
      return;
    }
    try {
      await callTool('app_save_prefs', { prefs: patch });
    } catch {
      // non-fatal
    }
  };

  const handleSendToContext = async (detail: BdIssueDetail) => {
    const app = appRef.current;
    if (!app || !canUpdateContext || demoMode) return;
    const text = [
      `Bead ${detail.id} (${detail.issue_type}, ${detail.effectiveStatus}, P${detail.priority}): ${detail.title}`,
      detail.assignee ? `Assignee: ${detail.assignee}` : null,
      detail.description ? `Description:\n${detail.description}` : null,
      detail.acceptance_criteria ? `Acceptance Criteria:\n${detail.acceptance_criteria}` : null,
    ]
      .filter(Boolean)
      .join('\n\n');

    await app.updateModelContext({
      content: [
        {
          type: 'text',
          text,
          _meta: {
            'com.google.antigravity/ui': {
              label: `${detail.id}: ${detail.title.slice(0, 36)}`,
            },
          },
        } as never,
      ],
    });
  };

  const handleAskAgent = async (prompt: string) => {
    const app = appRef.current;
    if (!app || !canMessage) return;
    await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text: prompt }],
    });
  };

  const handleOpenLink = async (url: string) => {
    if (isStandaloneWeb) {
      window.open(url, '_blank', 'noopener,noreferrer');
      return;
    }
    const app = appRef.current;
    if (!app || !canOpenLinks) return;
    await app.openLink({ url });
  };

  const handleOpenHelp = () => {
    setShowHelp(true);
    if (!environment && connected && (isStandaloneWeb || appRef.current)) {
      void callTool<{ environment: EnvironmentInfo; repos: RepoSummary[] }>(
        'app_check_environment',
        { forceScan: false },
      )
        .then((res) => {
          setEnvironment(res.environment);
          if (res.repos && res.repos.length > 0 && repos.length === 0) {
            setRepos(res.repos);
          }
        })
        .catch(() => {});
    }
  };

  return (
    <I18nProvider
      locale={effectiveLocale}
      onChangeLocale={(next) => void updatePrefs({ locale: next })}
    >
      <RadarShell
        connected={connected}
        loading={loading}
        syncing={syncing}
        checkingEnv={checkingEnv}
        demoMode={demoMode}
        showHelp={showHelp}
        setShowHelp={setShowHelp}
        environment={environment}
        error={error}
        errorCode={errorCode}
        warning={warning}
        mode={mode}
        setMode={setMode}
        epicSubTab={epicSubTab}
        setEpicSubTab={setEpicSubTab}
        repos={repos}
        activeRepo={activeRepo}
        portfolio={portfolio}
        epicView={epicView}
        prefs={prefs}
        generatedAt={generatedAt}
        canMessage={canMessage}
        canUpdateContext={canUpdateContext}
        canOpenLinks={canOpenLinks}
        initialViewMode={webParamsRef.current.view}
        showAddRepo={showAddRepo}
        setShowAddRepo={setShowAddRepo}
        addRepoPath={addRepoPath}
        setAddRepoPath={setAddRepoPath}
        pinnedNodeId={pinnedNodeId}
        setPinnedNodeId={setPinnedNodeId}
        selectedIssueId={selectedIssueId}
        setSelectedIssueId={setSelectedIssueId}
        issueDetail={issueDetail}
        detailLoading={detailLoading}
        detailError={detailError}
        onRepoChange={handleRepoChange}
        onAddRepo={handleAddRepo}
        onUpdatePrefs={updatePrefs}
        onRefresh={handleRefresh}
        onCheckEnvironment={handleCheckEnvironment}
        onOpenHelp={handleOpenHelp}
        onToggleDemo={handleToggleDemo}
        onAskAgent={handleAskAgent}
        onOpenLink={handleOpenLink}
        onLoadPortfolio={loadPortfolio}
        onOpenEpic={openEpic}
        onSendToContext={handleSendToContext}
      />
    </I18nProvider>
  );
};
