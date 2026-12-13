import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';
import { EpicView } from './components/EpicView.js';
import { IssueDrawer } from './components/IssueDrawer.js';
import { PortfolioView } from './components/PortfolioView.js';
import { EpicSkeleton, PortfolioSkeleton } from './components/Skeletons.js';
import { detectLocale, I18nProvider, useI18n } from './i18n.js';
import type {
  BdIssueDetail,
  DepthMode,
  EpicRadarView,
  PortfolioSummary,
  RadarErrorCode,
  RadarPayload,
  RadarPrefs,
  RepoSummary,
} from './types.js';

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
  constructor(message: string, errorCode?: RadarErrorCode) {
    super(message);
    this.errorCode = errorCode;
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
  onLoadPortfolio: (repoPath: string, includeClosed: boolean, forceRefresh?: boolean) => Promise<void>;
  onOpenEpic: (
    epicId: string,
    focusIssueId?: string,
    depthModeOverride?: DepthMode,
    forceRefresh?: boolean,
  ) => Promise<void>;
  onSendToContext: (detail: BdIssueDetail) => Promise<void>;
  onDiscussInChat: (detail: BdIssueDetail, text: string) => Promise<void>;
}

const RadarShell: React.FC<RadarInnerProps> = ({
  connected,
  loading,
  syncing,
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
  onLoadPortfolio,
  onOpenEpic,
  onSendToContext,
  onDiscussInChat,
}) => {
  const { locale, setLocale, t, formatClockTime } = useI18n();
  const isDagFill = mode === 'epic' && Boolean(epicView) && epicSubTab === 'dag';
  const showBdNotFound = !loading && errorCode === 'bd_not_found';
  const showNoRepos =
    !loading &&
    !portfolio &&
    !epicView &&
    !showBdNotFound &&
    (errorCode === 'no_repos' || (connected && repos.length === 0 && !error));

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
                  if (activeRepo && !portfolio) {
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
          {repos.length > 0 && (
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

          <button
            type="button"
            className="br-btn"
            onClick={() => setLocale(locale === 'en' ? 'ru' : 'en')}
            title={t.langToggleTitle}
          >
            {locale.toUpperCase()}
          </button>

          {generatedAt && (
            <span style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>
              {formatClockTime(generatedAt)}
            </span>
          )}
        </div>
      </header>
      {syncing && !loading && <div className="br-sync-bar" aria-hidden="true" />}

      <main className="br-main">
        {showAddRepo && (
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

        {error && !showBdNotFound && !showNoRepos && <div className="br-banner-error">{error}</div>}
        {warning && !error && <div className="br-banner-warn">{t.cachedWarning(warning)}</div>}

        {loading && mode === 'portfolio' && !portfolio && <PortfolioSkeleton />}
        {loading && mode === 'epic' && !epicView && <EpicSkeleton />}

        {showBdNotFound && (
          <div className="br-onboarding">
            <div className="br-onboarding-title">{t.bdNotFoundTitle}</div>
            <div className="br-onboarding-desc">{t.bdNotFoundDesc}</div>
            <div className="br-onboarding-code">{t.bdNotFoundHint}</div>
            {error && (
              <div style={{ fontSize: 11, color: 'var(--br-text-faint)' }}>{error}</div>
            )}
            <div className="br-onboarding-actions">
              <button
                type="button"
                className="br-btn br-btn-primary"
                onClick={() => void onRefresh()}
                disabled={!activeRepo}
              >
                {t.retryBtn}
              </button>
            </div>
          </div>
        )}

        {showNoRepos && (
          <div className="br-onboarding">
            <div className="br-onboarding-title">{t.noReposTitle}</div>
            <div className="br-onboarding-desc">{t.noReposDesc}</div>
            <div className="br-onboarding-actions">
              <button
                type="button"
                className="br-btn br-btn-primary"
                onClick={() => setShowAddRepo(true)}
              >
                {t.addProjectNowBtn}
              </button>
            </div>
          </div>
        )}

        {!loading && !portfolio && !epicView && !error && !showBdNotFound && !showNoRepos && (
          <div className="br-empty">
            {connected ? t.emptyNoData : t.emptyConnecting}
          </div>
        )}

        {mode === 'portfolio' && portfolio && (
          <PortfolioView
            portfolio={portfolio}
            includeClosed={Boolean(prefs.includeClosed)}
            onToggleIncludeClosed={(next) => {
              void onUpdatePrefs({ includeClosed: next });
              if (activeRepo) {
                void onLoadPortfolio(activeRepo, next, false);
              }
            }}
            onOpenEpic={(epicId, focusId) => void onOpenEpic(epicId, focusId)}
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
              if (activeRepo && !portfolio) {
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
        canMessage={canMessage}
        canUpdateContext={canUpdateContext}
        onClose={() => setSelectedIssueId(null)}
        onSelectIssue={(id) => setSelectedIssueId(id)}
        onOpenAsEpic={(id) => void onOpenEpic(id)}
        onSendToContext={(d) => void onSendToContext(d)}
        onDiscussInChat={(d) =>
          void onDiscussInChat(d, t.discussPrompt(d.id, d.title, d.effectiveStatus))
        }
      />
    </div>
  );
};

export const AppRoot: React.FC = () => {
  const appRef = useRef<App | null>(null);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<RadarErrorCode | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [hostLocale, setHostLocale] = useState<string | undefined>(undefined);

  const [mode, setMode] = useState<'portfolio' | 'epic'>('portfolio');
  const [epicSubTab, setEpicSubTab] = useState<'dag' | 'chains'>('dag');
  const [repos, setRepos] = useState<RepoSummary[]>([]);
  const [activeRepo, setActiveRepo] = useState<string | null>(null);
  const [portfolio, setPortfolio] = useState<PortfolioSummary | null>(null);
  const [epicView, setEpicView] = useState<EpicRadarView | null>(null);
  const [prefs, setPrefs] = useState<RadarPrefs>({
    includeClosed: false,
    depthMode: 'auto',
    autoRefresh: false,
    showSoftEdges: false,
  });
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);

  const [canMessage, setCanMessage] = useState(false);
  const [canUpdateContext, setCanUpdateContext] = useState(false);

  const [showAddRepo, setShowAddRepo] = useState(false);
  const [addRepoPath, setAddRepoPath] = useState('');

  const [pinnedNodeId, setPinnedNodeId] = useState<string | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [issueDetail, setIssueDetail] = useState<BdIssueDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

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

  const callTool = useCallback(async <T,>(name: string, args: Record<string, unknown>): Promise<T> => {
    const app = appRef.current;
    if (!app) throw new Error('MCP App bridge is not ready');
    const result = await app.callServerTool({ name, arguments: args });
    if (result.isError) {
      const structured = result.structuredContent as
        | { error?: string; errorCode?: RadarErrorCode }
        | undefined;
      const msg =
        structured?.error ??
        result.content?.find((c) => c.type === 'text')?.text ??
        `Tool ${name} failed`;
      throw new ToolError(msg, structured?.errorCode);
    }
    return (result.structuredContent ?? {}) as T;
  }, []);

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
      const targetRepo = repoOverride ?? activeRepo;
      if (!targetRepo) return;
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
        if (focusIssueId) {
          setPinnedNodeId(focusIssueId);
        } else {
          setPinnedNodeId(null);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : String(err));
        setErrorCode(inferErrorCode(err));
      } finally {
        setLoading(false);
      }
    },
    [activeRepo, callTool, mergeRepoSummary, prefs.depthMode],
  );

  const applyPayload = useCallback(
    (payload: RadarPayload) => {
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
        setPrefs((prev) => ({ ...prev, ...payload.prefs }));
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

  useEffect(() => {
    const app = new App({ name: 'Beads Radar', version: '1.0.0' }, {});
    appRef.current = app;

    app.ontoolinput = () => {
      setLoading(true);
      setError(null);
      setErrorCode(null);
      setWarning(null);
    };

    app.ontoolresult = (result) => {
      if (result?.structuredContent) {
        applyPayload(result.structuredContent as unknown as RadarPayload);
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
        }
        const caps = app.getHostCapabilities();
        setCanMessage(Boolean(caps?.message));
        setCanUpdateContext(Boolean(caps?.updateModelContext));
      })
      .catch((err) => {
        if (disposed) return;
        setLoading(false);
        setError(err instanceof Error ? err.message : String(err));
      });

    return () => {
      disposed = true;
    };
  }, [applyPayload]);

  const handleRefresh = useCallback(async () => {
    if (!activeRepo) return;
    if (mode === 'epic' && epicView) {
      await openEpic(epicView.epic.id, selectedIssueId ?? undefined, epicView.depthModeRequested, true);
    } else {
      await loadPortfolio(activeRepo, Boolean(prefs.includeClosed), true);
    }
  }, [activeRepo, mode, epicView, selectedIssueId, openEpic, loadPortfolio, prefs.includeClosed]);

  useEffect(() => {
    if (!prefs.autoRefresh || !connected || !activeRepo) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      void handleRefresh();
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [prefs.autoRefresh, connected, activeRepo, handleRefresh]);

  useEffect(() => {
    if (!selectedIssueId || !activeRepo) {
      setIssueDetail(null);
      setDetailError(null);
      return;
    }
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
  }, [selectedIssueId, activeRepo, callTool]);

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
    const next = { ...prefs, ...patch };
    setPrefs(next);
    try {
      await callTool('app_save_prefs', { prefs: patch });
    } catch {
      // non-fatal
    }
  };

  const handleSendToContext = async (detail: BdIssueDetail) => {
    const app = appRef.current;
    if (!app || !canUpdateContext) return;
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

  const handleDiscussInChat = async (_detail: BdIssueDetail, text: string) => {
    const app = appRef.current;
    if (!app || !canMessage) return;
    await app.sendMessage({
      role: 'user',
      content: [{ type: 'text', text }],
    });
  };

  const effectiveLocale = prefs.locale ?? detectLocale(hostLocale);

  return (
    <I18nProvider
      locale={effectiveLocale}
      onChangeLocale={(next) => void updatePrefs({ locale: next })}
    >
      <RadarShell
        connected={connected}
        loading={loading}
        syncing={syncing}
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
        onLoadPortfolio={loadPortfolio}
        onOpenEpic={openEpic}
        onSendToContext={handleSendToContext}
        onDiscussInChat={handleDiscussInChat}
      />
    </I18nProvider>
  );
};
