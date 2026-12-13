import {
  buildEpicRadar,
  buildHierarchyGraph,
  buildPortfolio,
} from '../server/graph.js';
import type {
  BdIssueBrief,
  BdIssueDetail,
  BdIssueDetailLink,
  DepthMode,
  EpicRadarView,
  Locale,
  PortfolioSummary,
} from './types.js';

interface DemoCopy {
  titles: Record<string, string>;
  descriptions: Record<string, string>;
  acceptance: Record<string, string>;
  designNote: string;
}

const EN_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Public v1.0 Launch: Core Architecture, Sync & Docs',
    'demo-launch.1': 'Define plugin manifest schema & cross-platform launcher',
    'demo-launch.2': 'Implement interactive DAG canvas with wave lanes',
    'demo-launch.3': 'Build incremental disk cache & snapshot warmup',
    'demo-launch.4': 'Design first-run onboarding & light/dark themes',
    'demo-launch.5': 'Integration milestone: end-to-end MCP handshake verification',
    'demo-launch.6': 'Publish release checklist & v1.0.0 tag',
    'demo-launch.7': 'Sub-epic: Multi-language & accessibility audit',
    'demo-launch.7a': 'Extract English & Russian UI string dictionaries',
    'demo-launch.7b': 'Keyboard navigation & ARIA labels pass',
    'demo-launch.7c': 'Verify color contrast across host light & dark themes',
    'demo-launch.8': 'Clean up stale feature flags before tagging',
    'demo-launch.9': 'Archive legacy prototype screenshots',

    'demo-perf': 'Graph Rendering & Cold-Start Latency Optimization',
    'demo-perf.1': 'Profile initial RPC payload serialization size',
    'demo-perf.2': 'Viewport-cull offscreen SVG edges during pan/zoom',
    'demo-perf.3': 'Eliminate redundant hierarchy passes on repeated opens',
    'demo-perf.4': 'Add 24KB portfolio snapshot fast-path on startup',

    'demo-auth': 'Security & Sandbox Boundary Hardening',
    'demo-auth.1': 'Restrict app-only tools from model tool list',
    'demo-auth.2': 'Audit CSP compliance for single-file HTML UI',
    'demo-auth.3': 'Verify zero home-directory recursion in repo scanner',
  },
  descriptions: {
    'demo-launch.5':
      'Convergence gate ensuring the DAG canvas, background snapshot cache, and onboarding UX all pass stdio MCP verification together before release tagging.',
    'demo-launch.2':
      'Render topological execution waves left-to-right with pan/zoom, minimap navigation, critical path highlights, and collapsible closed stacks.',
    'demo-launch.7':
      'Nested sub-epic tracking localization and accessibility improvements prior to public launch.',
  },
  acceptance: {
    'demo-launch.5':
      '1. Standalone server runs with zero node_modules.\n2. All unit tests pass across macOS, Linux, and Windows.\n3. Both light and dark themes pass contrast review.',
  },
  designNote:
    'This is an interactive sample issue from Beads Radar Demo Mode. You can pin chains, toggle depth modes, isolate subgraphs, or inspect dependencies.',
};

const RU_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Публичный релиз v1.0: ядро, кэш и документация',
    'demo-launch.1': 'Схема манифеста плагина и кросс-платформенный запуск',
    'demo-launch.2': 'Интерактивная карта DAG с волнами и дорожками',
    'demo-launch.3': 'Инкрементальный кэш на диске и прогрев снапшота',
    'demo-launch.4': 'Онбординг первого запуска и светлая/тёмная темы',
    'demo-launch.5': 'Веха интеграции: сквозная проверка MCP-протокола',
    'demo-launch.6': 'Чек-лист публикации и тег v1.0.0',
    'demo-launch.7': 'Под-эпик: локализация и доступность интерфейса',
    'demo-launch.7a': 'Вынести словари EN / RU для всех экранов UI',
    'demo-launch.7b': 'Проверить навигацию с клавиатуры и ARIA-атрибуты',
    'demo-launch.7c': 'Проверить контрастность в светлой и тёмной темах',
    'demo-launch.8': 'Убрать устаревшие флаги перед релизом',
    'demo-launch.9': 'Архивировать старые скриншоты прототипа',

    'demo-perf': 'Оптимизация рендера графа и холодного старта',
    'demo-perf.1': 'Замерить размер сериализации начального payload',
    'demo-perf.2': 'Оптимизировать перерисовку рёбер SVG при зуме и драге',
    'demo-perf.3': 'Убрать повторные проходы по графу иерархии',
    'demo-perf.4': 'Добавить быстрый 24KB снапшот портфеля на старте',

    'demo-auth': 'Безопасность и изоляция sandbox',
    'demo-auth.1': 'Скрыть app-only инструменты от списка инструментов модели',
    'demo-auth.2': 'Проверить CSP для однофайлового HTML-бандла',
    'demo-auth.3': 'Исключить рекурсивное сканирование домашней папки',
  },
  descriptions: {
    'demo-launch.5':
      'Точка схождения (веха), где соединяются параллельные ветки карты DAG, дискового кэша и онбординга перед финальной публикацией.',
    'demo-launch.2':
      'Отображение топологических волн слева направо, миникарта, критический путь и сворачивание закрытых узлов.',
    'demo-launch.7':
      'Вложенный под-эпик по локализации интерфейса и проверке доступности перед публичным релизом.',
  },
  acceptance: {
    'demo-launch.5':
      '1. Сервер запускается без node_modules.\n2. Юнит-тесты проходят на macOS, Linux и Windows.\n3. Светлая и тёмная темы корректно контрастируют.',
  },
  designNote:
    'Это демонстрационная задача из встроенного демо-режима Beads Radar. Вы можете закреплять цепочки, переключать глубину иерархии (Вехи L1 / Все) и изучать граф.',
};

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}

function buildDemoIssues(locale: Locale): BdIssueBrief[] {
  const c = locale === 'ru' ? RU_COPY : EN_COPY;
  const t = (id: string) => c.titles[id] ?? id;

  return [
    // Epic 1: demo-launch (rich multi-wave DAG with fork, sync gate, critical path, nested sub-epic, soft link, standalone)
    {
      id: 'demo-launch',
      title: t('demo-launch'),
      status: 'open',
      priority: 0,
      issue_type: 'epic',
      assignee: 'alice',
      labels: ['release', 'v1.0'],
      created_at: hoursAgo(24 * 14),
      updated_at: hoursAgo(1),
    },
    {
      id: 'demo-launch.1',
      title: t('demo-launch.1'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-launch',
      assignee: 'alice',
      created_at: hoursAgo(24 * 12),
      started_at: hoursAgo(24 * 10),
      updated_at: hoursAgo(6),
      closed_at: hoursAgo(6),
    },
    {
      id: 'demo-launch.2',
      title: t('demo-launch.2'),
      status: 'in_progress',
      priority: 1,
      issue_type: 'feature',
      parent: 'demo-launch',
      assignee: 'alice',
      labels: ['ui', 'dag'],
      created_at: hoursAgo(24 * 8),
      started_at: hoursAgo(10),
      updated_at: hoursAgo(0.4),
      dependencies: [{ issue_id: 'demo-launch.2', depends_on_id: 'demo-launch.1', type: 'blocks' }],
    },
    {
      id: 'demo-launch.3',
      title: t('demo-launch.3'),
      status: 'in_progress',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-launch',
      assignee: 'bob',
      labels: ['perf'],
      created_at: hoursAgo(24 * 8),
      started_at: hoursAgo(18),
      updated_at: hoursAgo(2),
      dependencies: [{ issue_id: 'demo-launch.3', depends_on_id: 'demo-launch.1', type: 'blocks' }],
    },
    {
      id: 'demo-launch.4',
      title: t('demo-launch.4'),
      status: 'in_progress',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-launch',
      assignee: 'charlie',
      labels: ['ux'],
      created_at: hoursAgo(24 * 15),
      started_at: hoursAgo(24 * 11),
      updated_at: hoursAgo(24 * 10), // intentionally >7d stale for demo clarity
      dependencies: [
        { issue_id: 'demo-launch.4', depends_on_id: 'demo-launch.1', type: 'blocks' },
        { issue_id: 'demo-launch.4', depends_on_id: 'demo-launch.7', type: 'related' },
      ],
    },
    {
      id: 'demo-launch.5',
      title: t('demo-launch.5'),
      status: 'open',
      priority: 0,
      issue_type: 'milestone',
      parent: 'demo-launch',
      assignee: 'alice',
      labels: ['milestone', 'qa'],
      created_at: hoursAgo(24 * 7),
      updated_at: hoursAgo(3),
      dependencies: [
        { issue_id: 'demo-launch.5', depends_on_id: 'demo-launch.2', type: 'blocks' },
        { issue_id: 'demo-launch.5', depends_on_id: 'demo-launch.3', type: 'blocks' },
        { issue_id: 'demo-launch.5', depends_on_id: 'demo-launch.4', type: 'blocks' },
      ],
    },
    {
      id: 'demo-launch.6',
      title: t('demo-launch.6'),
      status: 'open',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-launch',
      labels: ['release'],
      created_at: hoursAgo(24 * 5),
      updated_at: hoursAgo(4),
      dependencies: [
        { issue_id: 'demo-launch.6', depends_on_id: 'demo-launch.5', type: 'blocks' },
        { issue_id: 'demo-launch.6', depends_on_id: 'demo-launch.7', type: 'blocks' },
      ],
    },
    // Nested sub-epic
    {
      id: 'demo-launch.7',
      title: t('demo-launch.7'),
      status: 'open',
      priority: 1,
      issue_type: 'epic',
      parent: 'demo-launch',
      assignee: 'dana',
      labels: ['i18n', 'a11y'],
      created_at: hoursAgo(24 * 6),
      updated_at: hoursAgo(1.5),
    },
    {
      id: 'demo-launch.7a',
      title: t('demo-launch.7a'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-launch.7',
      assignee: 'dana',
      created_at: hoursAgo(24 * 5),
      started_at: hoursAgo(24 * 3),
      updated_at: hoursAgo(5),
      closed_at: hoursAgo(5),
    },
    {
      id: 'demo-launch.7b',
      title: t('demo-launch.7b'),
      status: 'in_progress',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-launch.7',
      assignee: 'dana',
      created_at: hoursAgo(24 * 4),
      started_at: hoursAgo(4),
      updated_at: hoursAgo(1.5),
      dependencies: [{ issue_id: 'demo-launch.7b', depends_on_id: 'demo-launch.7a', type: 'blocks' }],
    },
    {
      id: 'demo-launch.7c',
      title: t('demo-launch.7c'),
      status: 'open',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-launch.7',
      created_at: hoursAgo(24 * 3),
      updated_at: hoursAgo(8),
      dependencies: [{ issue_id: 'demo-launch.7c', depends_on_id: 'demo-launch.7b', type: 'blocks' }],
    },
    // Standalone nodes
    {
      id: 'demo-launch.8',
      title: t('demo-launch.8'),
      status: 'open',
      priority: 3,
      issue_type: 'chore',
      parent: 'demo-launch',
      created_at: hoursAgo(24 * 3),
      updated_at: hoursAgo(24),
    },
    {
      id: 'demo-launch.9',
      title: t('demo-launch.9'),
      status: 'closed',
      priority: 3,
      issue_type: 'chore',
      parent: 'demo-launch',
      created_at: hoursAgo(24 * 9),
      updated_at: hoursAgo(20),
      closed_at: hoursAgo(20),
    },

    // Epic 2: demo-perf
    {
      id: 'demo-perf',
      title: t('demo-perf'),
      status: 'open',
      priority: 1,
      issue_type: 'epic',
      assignee: 'bob',
      labels: ['perf'],
      created_at: hoursAgo(24 * 10),
      updated_at: hoursAgo(2),
    },
    {
      id: 'demo-perf.1',
      title: t('demo-perf.1'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-perf',
      assignee: 'bob',
      created_at: hoursAgo(24 * 7),
      updated_at: hoursAgo(14),
      closed_at: hoursAgo(14),
    },
    {
      id: 'demo-perf.2',
      title: t('demo-perf.2'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-perf',
      assignee: 'bob',
      created_at: hoursAgo(24 * 6),
      updated_at: hoursAgo(3),
      closed_at: hoursAgo(3),
      dependencies: [{ issue_id: 'demo-perf.2', depends_on_id: 'demo-perf.1', type: 'blocks' }],
    },
    {
      id: 'demo-perf.3',
      title: t('demo-perf.3'),
      status: 'in_progress',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-perf',
      assignee: 'alice',
      created_at: hoursAgo(24 * 5),
      started_at: hoursAgo(6),
      updated_at: hoursAgo(2),
      dependencies: [{ issue_id: 'demo-perf.3', depends_on_id: 'demo-perf.1', type: 'blocks' }],
    },
    {
      id: 'demo-perf.4',
      title: t('demo-perf.4'),
      status: 'open',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-perf',
      created_at: hoursAgo(24 * 4),
      updated_at: hoursAgo(24),
      dependencies: [
        { issue_id: 'demo-perf.4', depends_on_id: 'demo-perf.2', type: 'blocks' },
        { issue_id: 'demo-perf.4', depends_on_id: 'demo-perf.3', type: 'blocks' },
      ],
    },

    // Epic 3: demo-auth (closed)
    {
      id: 'demo-auth',
      title: t('demo-auth'),
      status: 'closed',
      priority: 2,
      issue_type: 'epic',
      assignee: 'dana',
      labels: ['security'],
      created_at: hoursAgo(24 * 20),
      updated_at: hoursAgo(72),
      closed_at: hoursAgo(72),
    },
    {
      id: 'demo-auth.1',
      title: t('demo-auth.1'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-auth',
      created_at: hoursAgo(24 * 18),
      updated_at: hoursAgo(96),
      closed_at: hoursAgo(96),
    },
    {
      id: 'demo-auth.2',
      title: t('demo-auth.2'),
      status: 'closed',
      priority: 1,
      issue_type: 'task',
      parent: 'demo-auth',
      created_at: hoursAgo(24 * 16),
      updated_at: hoursAgo(80),
      closed_at: hoursAgo(80),
      dependencies: [{ issue_id: 'demo-auth.2', depends_on_id: 'demo-auth.1', type: 'blocks' }],
    },
    {
      id: 'demo-auth.3',
      title: t('demo-auth.3'),
      status: 'closed',
      priority: 2,
      issue_type: 'task',
      parent: 'demo-auth',
      created_at: hoursAgo(24 * 15),
      updated_at: hoursAgo(72),
      closed_at: hoursAgo(72),
    },
  ];
}

export function getDemoPortfolio(locale: Locale, includeClosed: boolean): PortfolioSummary {
  const issues = buildDemoIssues(locale);
  return buildPortfolio(issues, { includeClosed });
}

export function getDemoEpicView(
  locale: Locale,
  epicId: string,
  depthMode: DepthMode,
): EpicRadarView {
  const issues = buildDemoIssues(locale);
  return buildEpicRadar(issues, epicId, { depthMode });
}

export function getDemoIssueDetail(locale: Locale, issueId: string): BdIssueDetail {
  const issues = buildDemoIssues(locale);
  const graph = buildHierarchyGraph(issues);
  const issue = graph.byId.get(issueId) ?? issues[0];
  const copy = locale === 'ru' ? RU_COPY : EN_COPY;

  const toLink = (id: string, depType?: string): BdIssueDetailLink | null => {
    const target = graph.byId.get(id);
    if (!target) return null;
    return {
      id: target.id,
      title: target.title,
      status: target.status,
      priority: target.priority,
      issue_type: target.issue_type,
      assignee: target.assignee ?? null,
      dependency_type: depType,
    };
  };

  const dependencies: BdIssueDetailLink[] = (issue.dependencies ?? [])
    .map((d) => toLink(d.depends_on_id, d.type))
    .filter((x): x is BdIssueDetailLink => x !== null);

  const dependents: BdIssueDetailLink[] = [];
  for (const depId of graph.blockingDependents.get(issue.id) ?? []) {
    const link = toLink(depId, 'blocks');
    if (link) dependents.push(link);
  }
  for (const childId of graph.childrenOf.get(issue.id) ?? []) {
    const link = toLink(childId, 'parent-child');
    if (link) dependents.push(link);
  }

  return {
    id: issue.id,
    title: issue.title,
    description: copy.descriptions[issue.id] ?? copy.designNote,
    design: copy.designNote,
    acceptance_criteria: copy.acceptance[issue.id] ?? '',
    notes: '',
    close_reason: issue.status === 'closed' ? 'Completed in demo sample' : '',
    status: issue.status,
    effectiveStatus: graph.effectiveStatusOf.get(issue.id) ?? 'ready',
    priority: issue.priority,
    issue_type: issue.issue_type,
    assignee: issue.assignee ?? null,
    owner: null,
    parent: issue.parent ?? null,
    labels: issue.labels ?? [],
    created_at: issue.created_at ?? null,
    started_at: issue.started_at ?? null,
    updated_at: issue.updated_at ?? null,
    closed_at: issue.closed_at ?? null,
    dependencies,
    dependents,
    comments: [],
    hasChildren: (graph.childrenOf.get(issue.id)?.length ?? 0) > 0,
  };
}
