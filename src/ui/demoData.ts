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
  closeReason: string;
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
    'demo-launch.7a': 'Extract multi-language UI string dictionaries',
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
  closeReason: 'Completed in demo sample',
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
    'demo-launch.7a': 'Вынести словари локализации для всех экранов UI',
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
  closeReason: 'Выполнено в демо-примере',
};

const ZH_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'v1.0 公开发布：核心架构、同步缓存与文档',
    'demo-launch.1': '定义插件清单架构与跨平台启动方式',
    'demo-launch.2': '实现支持执行波次与泳道的交互式 DAG 画布',
    'demo-launch.3': '构建增量磁盘缓存与快照预热机制',
    'demo-launch.4': '设计首次启动引导与浅色/深色主题适配',
    'demo-launch.5': '集成里程碑：端到端 MCP 协议握手验证',
    'demo-launch.6': '发布检查清单与 v1.0.0 版本标签',
    'demo-launch.7': '子史诗：多语言本地化与无障碍审计',
    'demo-launch.7a': '抽离多语言 UI 文案字典',
    'demo-launch.7b': '完成键盘导航与 ARIA 标签走查',
    'demo-launch.7c': '验证浅色/深色宿主主题下的色彩对比度',
    'demo-launch.8': '在打标签前清理过时特性开关',
    'demo-launch.9': '归档早期原型截图',

    'demo-perf': '图谱渲染与冷启动延迟优化',
    'demo-perf.1': '分析初始 RPC 负载序列化体积',
    'demo-perf.2': '平移缩放时裁剪视口外 SVG 连线',
    'demo-perf.3': '消除重复打开时的冗余层级遍历',
    'demo-perf.4': '新增启动阶段 24KB 组合快照快路径',

    'demo-auth': '安全与沙箱边界加固',
    'demo-auth.1': '将 app-only 工具从模型工具列表隔离',
    'demo-auth.2': '审计单文件 HTML 界面的 CSP 合规性',
    'demo-auth.3': '确保仓库扫描器不递归遍历主目录',
  },
  descriptions: {
    'demo-launch.5': '汇合检查点：确保 DAG 画布、磁盘缓存与首次引导在发布前共同通过 stdio MCP 端到端验证。',
    'demo-launch.2': '按拓扑波次从左至右渲染节点，支持缩放平移、小地图导航、关键路径高亮和已关闭节点折叠。',
    'demo-launch.7': '追踪发布前多语言本地化与无障碍体验改进的子史诗。',
  },
  acceptance: {
    'demo-launch.5': '1. 独立服务端无需 node_modules 即可运行。\n2. macOS、Linux 与 Windows 测试全部通过。\n3. 浅色与深色主题对比度均达标。',
  },
  designNote: '这是 Beads Radar 演示模式中的示例任务。你可以固定依赖链、切换层级粒度、隔离分支或查看详情。',
  closeReason: '已在演示示例中完成',
};

const KO_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'v1.0 공개 출시: 핵심 아키텍처, 동기화 및 문서',
    'demo-launch.1': '플러그인 매니페스트 스키마 및 크로스 플랫폼 런처 정의',
    'demo-launch.2': '실행 웨이브·레인을 지원하는 대화형 DAG 캔버스 구현',
    'demo-launch.3': '증분 디스크 캐시 및 스냅샷 예열 구축',
    'demo-launch.4': '초기 온보딩 및 라이트/다크 테마 설계',
    'demo-launch.5': '통합 마일스톤: 엔드투엔드 MCP 핸드셰이크 검증',
    'demo-launch.6': '릴리스 체크리스트 게시 및 v1.0.0 태그 생성',
    'demo-launch.7': '서브 에픽: 다국어 지원 및 접근성 점검',
    'demo-launch.7a': '다국어 UI 문자열 사전 추출',
    'demo-launch.7b': '키보드 탐색 및 ARIA 레이블 점검',
    'demo-launch.7c': '호스트 라이트/다크 테마 색상 대비 검증',
    'demo-launch.8': '태그 전 오래된 피처 플래그 정리',
    'demo-launch.9': '구형 프로토타입 스크린샷 아카이브',

    'demo-perf': '그래프 렌더링 및 콜드 스타트 지연 최적화',
    'demo-perf.1': '초기 RPC 페이로드 직렬화 크기 프로파일링',
    'demo-perf.2': '팬/줌 시 화면 밖 SVG 간선 컬링',
    'demo-perf.3': '반복 열기 시 중복 계층 순회 제거',
    'demo-perf.4': '시작 시 24KB 포트폴리오 스냅샷 고속 경로 추가',

    'demo-auth': '보안 및 샌드박스 경계 강화',
    'demo-auth.1': '모델 도구 목록에서 app-only 도구 제한',
    'demo-auth.2': '단일 파일 HTML UI의 CSP 준수 감사',
    'demo-auth.3': '저장소 스캐너의 홈 디렉터리 재귀 방지 검증',
  },
  descriptions: {
    'demo-launch.5': '릴리스 태깅 전 DAG 캔버스, 백그라운드 캐시, 온보딩 UX가 모두 stdio MCP 검증을 통과하는지 확인하는 합류 게이트입니다.',
    'demo-launch.2': '위상 실행 웨이브를 왼쪽에서 오른쪽으로 배치하고 팬/줌, 미니맵, 임계 경로 강조 및 완료 노드 접기를 제공합니다.',
    'demo-launch.7': '공개 출시 전 현지화 및 접근성 개선을 추적하는 중첩 서브 에픽입니다.',
  },
  acceptance: {
    'demo-launch.5': '1. node_modules 없이 독립 서버 실행.\n2. macOS, Linux, Windows 단위 테스트 모두 통과.\n3. 라이트·다크 테마 대비 검토 통과.',
  },
  designNote: 'Beads Radar 데모 모드의 대화형 샘플 이슈입니다. 체인을 고정하거나 계층 깊이를 전환하며 그래프를 탐색해 보세요.',
  closeReason: '데모 샘플에서 완료됨',
};

const JA_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'v1.0 公開リリース: コア設計・同期キャッシュ・ドキュメント',
    'demo-launch.1': 'プラグインマニフェスト仕様とクロスプラットフォーム起動の定義',
    'demo-launch.2': 'ウェーブ＆レーン対応のインタラクティブ DAG キャンバス実装',
    'demo-launch.3': '増分ディスクキャッシュとスナップショット予熱の構築',
    'demo-launch.4': '初回オンボーディングとライト/ダークテーマ設計',
    'demo-launch.5': '統合マイルストーン: E2E MCP ハンドシェイク検証',
    'demo-launch.6': 'リリースチェックリスト公開と v1.0.0 タグ作成',
    'demo-launch.7': 'サブエピック: 多言語対応とアクセシビリティ監査',
    'demo-launch.7a': '多言語 UI 文言辞書の抽出',
    'demo-launch.7b': 'キーボード操作と ARIA ラベルの点検',
    'demo-launch.7c': 'ライト/ダーク各テーマでの配色コントラスト確認',
    'demo-launch.8': 'タグ付け前の古いフィーチャーフラグ整理',
    'demo-launch.9': '旧プロトタイプのスクリーンショットをアーカイブ',

    'demo-perf': 'グラフ描画とコールドスタート遅延の最適化',
    'demo-perf.1': '初期 RPC ペイロードのシリアライズサイズ計測',
    'demo-perf.2': 'パン/ズーム中の画面外 SVG エッジのカリング',
    'demo-perf.3': '再表示時の重複した階層走査を削減',
    'demo-perf.4': '起動時 24KB ポートフォリオスナップショット高速パス追加',

    'demo-auth': 'セキュリティとサンドボックス境界の強化',
    'demo-auth.1': 'モデル向けツール一覧から app-only ツールを除外',
    'demo-auth.2': '単一 HTML バンドルの CSP 準拠監査',
    'demo-auth.3': 'リポジトリスキャナのホーム再帰抑止を検証',
  },
  descriptions: {
    'demo-launch.5': 'DAG キャンバス、キャッシュ、オンボーディングが揃って stdio MCP 検証を通過することを確認する合流マイルストーンです。',
    'demo-launch.2': 'トポロジカル実行ウェーブを左から右に描画し、パン/ズーム、ミニマップ、クリティカルパス強調を提供します。',
    'demo-launch.7': '公開リリース前に多言語ローカライズとアクセシビリティ改善を追跡するサブエピックです。',
  },
  acceptance: {
    'demo-launch.5': '1. node_modules なしでスタンドアロン起動できること。\n2. macOS / Linux / Windows の単体テストが全件パスすること。\n3. ライト/ダークテーマのコントラスト基準を満たすこと。',
  },
  designNote: 'Beads Radar デモモードのサンプル課題です。チェーンのピン留め、階層深さの切替、サブグラフ分離などを試せます。',
  closeReason: 'デモサンプルで完了',
};

const FR_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Lancement public v1.0 : Architecture, Sync & Docs',
    'demo-launch.1': 'Définir le schéma manifeste et le lanceur multiplateforme',
    'demo-launch.2': 'Implémenter le canevas DAG interactif avec vagues',
    'demo-launch.3': 'Construire le cache disque incrémental et préchauffage',
    'demo-launch.4': 'Concevoir l’accueil premier lancement et thèmes clair/sombre',
    'demo-launch.5': 'Jalon d’intégration : vérification MCP de bout en bout',
    'demo-launch.6': 'Publier la checklist de sortie et le tag v1.0.0',
    'demo-launch.7': 'Sous-épic : Audit multilingue et accessibilité',
    'demo-launch.7a': 'Extraire les dictionnaires UI multilingues',
    'demo-launch.7b': 'Audit navigation clavier et attributs ARIA',
    'demo-launch.7c': 'Vérifier les contrastes en modes clair et sombre',
    'demo-launch.8': 'Nettoyer les anciens feature flags avant le tag',
    'demo-launch.9': 'Archiver les captures d’écran du prototype',

    'demo-perf': 'Optimisation du rendu graphe et démarrage à froid',
    'demo-perf.1': 'Profiler la taille de sérialisation RPC initiale',
    'demo-perf.2': 'Ignorer les arêtes SVG hors-écran lors du zoom',
    'demo-perf.3': 'Supprimer les parcours redondants de hiérarchie',
    'demo-perf.4': 'Ajouter un raccourci instantané portefeuille de 24 Ko',

    'demo-auth': 'Sécurité et durcissement du bac à sable',
    'demo-auth.1': 'Restreindre les outils app-only hors de la liste modèle',
    'demo-auth.2': 'Auditer la conformité CSP de l’interface HTML unique',
    'demo-auth.3': 'Vérifier l’absence de scan récursif du dossier HOME',
  },
  descriptions: {
    'demo-launch.5': 'Porte de convergence garantissant que le canevas DAG, le cache disque et l’accueil passent ensemble la validation MCP stdio.',
    'demo-launch.2': 'Affiche les vagues d’exécution de gauche à droite avec zoom, minicarte, chemin critique et piles fermées pliables.',
    'demo-launch.7': 'Sous-épic imbriqué suivant la localisation et l’accessibilité avant la publication.',
  },
  acceptance: {
    'demo-launch.5': '1. Serveur autonome sans node_modules.\n2. Tests unitaires verts sur macOS, Linux et Windows.\n3. Contrastes validés en clair et sombre.',
  },
  designNote: 'Exemple interactif du mode démo Beads Radar. Épinglez des chaînes, changez la profondeur et inspectez les dépendances.',
  closeReason: 'Terminé dans la démo',
};

const ES_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Lanzamiento público v1.0: Arquitectura, Sincronización y Docs',
    'demo-launch.1': 'Definir esquema del manifiesto y lanzador multiplataforma',
    'demo-launch.2': 'Implementar lienzo DAG interactivo con olas y carriles',
    'demo-launch.3': 'Construir caché incremental en disco y precalentamiento',
    'demo-launch.4': 'Diseñar guía inicial y temas claro/oscuro',
    'demo-launch.5': 'Hito de integración: verificación MCP de extremo a extremo',
    'demo-launch.6': 'Publicar checklist de salida y etiqueta v1.0.0',
    'demo-launch.7': 'Sub-épica: Auditoría multiidioma y accesibilidad',
    'demo-launch.7a': 'Extraer diccionarios multiidioma de la interfaz',
    'demo-launch.7b': 'Revisar navegación por teclado y etiquetas ARIA',
    'demo-launch.7c': 'Verificar contraste en temas claro y oscuro',
    'demo-launch.8': 'Limpiar banderas obsoletas antes del lanzamiento',
    'demo-launch.9': 'Archivar capturas antiguas del prototipo',

    'demo-perf': 'Optimización de renderizado de grafo y arranque en frío',
    'demo-perf.1': 'Medir tamaño de serialización del payload RPC inicial',
    'demo-perf.2': 'Recortar aristas SVG fuera de pantalla al hacer zoom',
    'demo-perf.3': 'Eliminar recorridos redundantes de jerarquía',
    'demo-perf.4': 'Añadir ruta rápida de instantánea de 24KB al iniciar',

    'demo-auth': 'Seguridad y aislamiento del sandbox',
    'demo-auth.1': 'Restringir herramientas app-only de la lista del modelo',
    'demo-auth.2': 'Auditar cumplimiento CSP de la interfaz HTML única',
    'demo-auth.3': 'Verificar cero recursión en el directorio HOME',
  },
  descriptions: {
    'demo-launch.5': 'Puerta de convergencia que verifica el lienzo DAG, la caché en disco y la guía inicial juntos mediante MCP stdio.',
    'demo-launch.2': 'Dibuja olas topológicas de izquierda a derecha con zoom, minimapa, ruta crítica y bloques cerrados plegables.',
    'demo-launch.7': 'Sub-épica anidada para mejoras de localización y accesibilidad previas a la publicación.',
  },
  acceptance: {
    'demo-launch.5': '1. Servidor autónomo sin node_modules.\n2. Pruebas unitarias en verde en macOS, Linux y Windows.\n3. Contraste aprobado en claro y oscuro.',
  },
  designNote: 'Tarea de ejemplo interactiva del Modo Demo de Beads Radar. Fija cadenas, cambia niveles de detalle o aísla subgrafos.',
  closeReason: 'Completado en la demo',
};

const DE_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Öffentlicher v1.0-Start: Kernarchitektur, Cache & Doku',
    'demo-launch.1': 'Plugin-Manifestschema & plattformübergreifenden Starter definieren',
    'demo-launch.2': 'Interaktiven DAG-Canvas mit Ausführungswellen umsetzen',
    'demo-launch.3': 'Inkrementellen Festplatten-Cache & Snapshot-Warmup bauen',
    'demo-launch.4': 'Ersteinrichtungs-Assistent & Hell/Dunkel-Themes gestalten',
    'demo-launch.5': 'Integrations-Meilenstein: End-to-End MCP-Handshake-Prüfung',
    'demo-launch.6': 'Release-Checkliste & v1.0.0-Tag veröffentlichen',
    'demo-launch.7': 'Unter-Epic: Mehrsprachigkeit & Barrierefreiheits-Audit',
    'demo-launch.7a': 'Mehrsprachige UI-Wörterbücher extrahieren',
    'demo-launch.7b': 'Tastaturnavigation & ARIA-Labels prüfen',
    'demo-launch.7c': 'Farbkontrast im hellen und dunklen Host-Theme prüfen',
    'demo-launch.8': 'Veraltete Feature-Flags vor dem Tag bereinigen',
    'demo-launch.9': 'Alte Prototyp-Screenshots archivieren',

    'demo-perf': 'Graph-Rendering & Kaltstart-Latenz optimieren',
    'demo-perf.1': 'Größe der initialen RPC-Payload profilieren',
    'demo-perf.2': 'SVG-Kanten außerhalb des Viewports beim Zoomen ausblenden',
    'demo-perf.3': 'Redundante Hierarchie-Durchläufe vermeiden',
    'demo-perf.4': 'Schnellen 24KB-Portfolio-Snapshot beim Start ergänzen',

    'demo-auth': 'Sicherheit & Sandbox-Grenzen härten',
    'demo-auth.1': 'App-only-Tools aus der Modell-Toolliste ausschließen',
    'demo-auth.2': 'CSP-Konformität für das Single-File-HTML prüfen',
    'demo-auth.3': 'Rekursion im Home-Verzeichnis beim Scannen ausschließen',
  },
  descriptions: {
    'demo-launch.5': 'Zusammenführungspunkt, der sicherstellt, dass DAG-Canvas, Hintergrund-Cache und Onboarding gemeinsam die stdio-MCP-Prüfung bestehen.',
    'demo-launch.2': 'Stellt topologische Wellen von links nach rechts mit Zoom, Minimap, kritischem Pfad und einklappbaren Stapeln dar.',
    'demo-launch.7': 'Verschachteltes Unter-Epic für Übersetzungen und Barrierefreiheit vor Release.',
  },
  acceptance: {
    'demo-launch.5': '1. Standalone-Server läuft ohne node_modules.\n2. Alle Unit-Tests bestehen auf macOS, Linux und Windows.\n3. Hell- und Dunkel-Theme bestehen Kontrastprüfung.',
  },
  designNote: 'Interaktives Beispiel aus dem Demo-Modus von Beads Radar. Fixiere Ketten, wechsle die Detailtiefe oder isoliere Teilgraphen.',
  closeReason: 'Im Demo-Beispiel abgeschlossen',
};

const PT_COPY: DemoCopy = {
  titles: {
    'demo-launch': 'Lançamento público v1.0: Arquitetura, Sync e Docs',
    'demo-launch.1': 'Definir esquema de manifesto e inicializador multiplataforma',
    'demo-launch.2': 'Implementar canvas DAG interativo com ondas paralelas',
    'demo-launch.3': 'Construir cache incremental em disco e aquecimento de snapshot',
    'demo-launch.4': 'Projetar onboarding inicial e temas claro/escuro',
    'demo-launch.5': 'Marco de integração: verificação MCP ponta a ponta',
    'demo-launch.6': 'Publicar checklist de release e tag v1.0.0',
    'demo-launch.7': 'Sub-épico: Auditoria multilíngue e acessibilidade',
    'demo-launch.7a': 'Extrair dicionários multilíngues de interface',
    'demo-launch.7b': 'Revisar navegação por teclado e rótulos ARIA',
    'demo-launch.7c': 'Verificar contraste nos temas claro e escuro',
    'demo-launch.8': 'Limpar flags antigas antes de gerar a tag',
    'demo-launch.9': 'Arquivar capturas antigas de protótipo',

    'demo-perf': 'Otimização de renderização e latência de partida a frio',
    'demo-perf.1': 'Medir tamanho da serialização inicial de payload RPC',
    'demo-perf.2': 'Ocultar arestas SVG fora da tela ao dar zoom',
    'demo-perf.3': 'Eliminar travessias redundantes de hierarquia',
    'demo-perf.4': 'Adicionar caminho rápido com snapshot de 24KB na abertura',

    'demo-auth': 'Segurança e endurecimento de fronteiras sandbox',
    'demo-auth.1': 'Restringir ferramentas app-only da lista do modelo',
    'demo-auth.2': 'Auditar conformidade CSP da UI em arquivo único HTML',
    'demo-auth.3': 'Garantir zero recursão na pasta HOME ao escanear repos',
  },
  descriptions: {
    'demo-launch.5': 'Marco de convergência garantindo que canvas DAG, cache em disco e onboarding passem juntos na verificação MCP stdio.',
    'demo-launch.2': 'Renderiza ondas topológicas da esquerda para a direita com zoom, minimapa, caminho crítico e pilhas recolhíveis.',
    'demo-launch.7': 'Sub-épico aninhado acompanhando localização e acessibilidade antes da publicação.',
  },
  acceptance: {
    'demo-launch.5': '1. Servidor autônomo roda sem node_modules.\n2. Testes unitários passam em macOS, Linux e Windows.\n3. Temas claro e escuro aprovados em contraste.',
  },
  designNote: 'Tarefa de exemplo interativa do Modo Demo do Beads Radar. Fixe cadeias, alterne a profundidade ou inspecione dependências.',
  closeReason: 'Concluído no exemplo demo',
};

const DEMO_COPY_BY_LOCALE: Record<Locale, DemoCopy> = {
  en: EN_COPY,
  ru: RU_COPY,
  zh: ZH_COPY,
  ko: KO_COPY,
  ja: JA_COPY,
  fr: FR_COPY,
  es: ES_COPY,
  de: DE_COPY,
  pt: PT_COPY,
};

function hoursAgo(h: number): string {
  return new Date(Date.now() - h * 3_600_000).toISOString();
}

function buildDemoIssues(locale: Locale): BdIssueBrief[] {
  const c = DEMO_COPY_BY_LOCALE[locale] ?? EN_COPY;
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
  const copy = DEMO_COPY_BY_LOCALE[locale] ?? EN_COPY;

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
    close_reason: issue.status === 'closed' ? copy.closeReason : '',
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
