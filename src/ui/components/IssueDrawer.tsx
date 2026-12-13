import React from 'react';
import { useI18n } from '../i18n.js';
import type { BdIssueDetail } from '../types.js';
import { PriorityPill, StatusBadge } from './StatusBadge.js';

interface IssueDrawerProps {
  issueId: string | null;
  detail: BdIssueDetail | null;
  loading: boolean;
  error: string | null;
  canMessage: boolean;
  canUpdateContext: boolean;
  onClose: () => void;
  onSelectIssue: (issueId: string) => void;
  onOpenAsEpic: (issueId: string) => void;
  onSendToContext: (detail: BdIssueDetail) => void;
  onDiscussInChat: (detail: BdIssueDetail) => void;
}

export const IssueDrawer: React.FC<IssueDrawerProps> = ({
  issueId,
  detail,
  loading,
  error,
  canMessage,
  canUpdateContext,
  onClose,
  onSelectIssue,
  onOpenAsEpic,
  onSendToContext,
  onDiscussInChat,
}) => {
  const { t, formatShortTime } = useI18n();
  if (!issueId) return null;

  return (
    <div
      className="br-drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="br-drawer" aria-label={t.drawerAria}>
        <div className="br-drawer-head">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span className="br-mono" style={{ fontWeight: 700 }}>
                {issueId}
              </span>
              {detail && (
                <>
                  <PriorityPill priority={detail.priority} />
                  <span className="br-pill">{detail.issue_type}</span>
                  <StatusBadge status={detail.effectiveStatus} />
                </>
              )}
            </div>
            <div style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35 }}>
              {detail ? detail.title : t.loadingIssueTitle}
            </div>
          </div>
          <button type="button" className="br-btn" onClick={onClose} aria-label={t.closeAria}>
            ✕
          </button>
        </div>

        <div className="br-drawer-body">
          {loading && <div style={{ color: 'var(--br-text-faint)' }}>{t.loadingFromBd}</div>}
          {error && <div className="br-banner-error">{error}</div>}

          {detail && (
            <>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {detail.assignee && (
                  <span className="br-pill" title={detail.assignee}>
                    {t.assigneeLabel}{' '}
                    {detail.assignee.length > 36
                      ? `${detail.assignee.slice(0, 34)}…`
                      : detail.assignee}
                  </span>
                )}
                <span className="br-pill">{t.createdLabel} {formatShortTime(detail.created_at)}</span>
                {detail.started_at && (
                  <span className="br-pill">{t.startedLabel} {formatShortTime(detail.started_at)}</span>
                )}
                {detail.closed_at && (
                  <span className="br-pill">{t.closedLabel} {formatShortTime(detail.closed_at)}</span>
                )}
              </div>

              {detail.labels.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {detail.labels.map((lbl) => (
                    <span key={lbl} className="br-pill">
                      {lbl}
                    </span>
                  ))}
                </div>
              )}

              {detail.hasChildren && (
                <div>
                  <button
                    type="button"
                    className="br-btn br-btn-primary"
                    onClick={() => onOpenAsEpic(detail.id)}
                  >
                    {t.openAsSubEpicBtn}
                  </button>
                </div>
              )}

              {detail.description && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">{t.sectionDescription}</span>
                  <pre className="br-pre">{detail.description}</pre>
                </div>
              )}

              {detail.acceptance_criteria && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">{t.sectionAcceptance}</span>
                  <pre className="br-pre">{detail.acceptance_criteria}</pre>
                </div>
              )}

              {detail.design && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">{t.sectionDesign}</span>
                  <pre className="br-pre">{detail.design}</pre>
                </div>
              )}

              {detail.notes && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">{t.sectionNotes}</span>
                  <pre className="br-pre">{detail.notes}</pre>
                </div>
              )}

              {detail.close_reason && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">{t.sectionCloseReason}</span>
                  <pre className="br-pre">{detail.close_reason}</pre>
                </div>
              )}

              {detail.dependencies.length > 0 && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">
                    {t.sectionDependsOn(detail.dependencies.length)}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {detail.dependencies.map((dep) => (
                      <button
                        key={`${dep.id}-${dep.dependency_type}`}
                        type="button"
                        className="br-btn"
                        style={{ justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
                        onClick={() => onSelectIssue(dep.id)}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <span className="br-mono">{dep.id}</span> · {dep.title}
                        </span>
                        <span className="br-pill" style={{ fontSize: 10 }}>
                          {dep.dependency_type || dep.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {detail.dependents.length > 0 && (
                <div className="br-drawer-block">
                  <span className="br-drawer-label">
                    {t.sectionDependents(detail.dependents.length)}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    {detail.dependents.map((dep) => (
                      <button
                        key={`${dep.id}-${dep.dependency_type}`}
                        type="button"
                        className="br-btn"
                        style={{ justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
                        onClick={() => onSelectIssue(dep.id)}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          <span className="br-mono">{dep.id}</span> · {dep.title}
                        </span>
                        <span className="br-pill" style={{ fontSize: 10 }}>
                          {dep.dependency_type || dep.status}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {detail && (canUpdateContext || canMessage) && (
          <div className="br-drawer-foot">
            {canUpdateContext && (
              <button
                type="button"
                className="br-btn"
                onClick={() => onSendToContext(detail)}
              >
                {t.sendToContextBtn}
              </button>
            )}
            {canMessage && (
              <button
                type="button"
                className="br-btn br-btn-primary"
                onClick={() => onDiscussInChat(detail)}
              >
                {t.discussInChatBtn}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
};
