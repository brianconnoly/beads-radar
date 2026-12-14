import assert from 'node:assert/strict';
import test from 'node:test';
import { getDemoEpicView, getDemoIssueDetail, getDemoPortfolio } from '../../ui/demoData.js';
import { DICTIONARIES, LOCALE_OPTIONS, detectLocale } from '../../ui/i18n.js';
import { SUPPORTED_LOCALES } from '../types.js';

test('DICTIONARIES provides complete key parity across all 9 supported locales', () => {
  assert.equal(SUPPORTED_LOCALES.length, 9);
  assert.equal(LOCALE_OPTIONS.length, 9);

  const enKeys = Object.keys(DICTIONARIES.en).sort();
  assert.ok(enKeys.length > 100);

  for (const locale of SUPPORTED_LOCALES) {
    const dict = DICTIONARIES[locale];
    assert.ok(dict, `Missing dictionary for ${locale}`);
    assert.deepEqual(
      Object.keys(dict).sort(),
      enKeys,
      `Key mismatch in locale ${locale}`,
    );

    for (const key of enKeys) {
      const val = dict[key as keyof typeof dict];
      if (typeof val === 'string') {
        assert.ok(val.trim().length > 0, `Empty string for ${locale}.${key}`);
      } else {
        assert.equal(typeof val, 'function', `Expected function or string for ${locale}.${key}`);
      }
    }

    // Verify dynamic tooltip functions produce non-empty strings
    assert.ok(dict.priorityTooltip(0).length > 0);
    assert.ok(dict.priorityTooltip(2).length > 0);
    assert.ok(dict.statusTooltip('in_progress', true).length > 0);
    assert.ok(dict.statusTooltip('ready', false, true).length > 0);
    assert.ok(dict.waveHeaderTooltip(1, true).length > 0);
    assert.ok(dict.waveSummaryTooltip(4, 1, 1, 2).length > 0);
  }
});

test('detectLocale maps BCP-47 prefixes cleanly and falls back to en', () => {
  assert.equal(detectLocale('zh-CN'), 'zh');
  assert.equal(detectLocale('zh-TW'), 'zh');
  assert.equal(detectLocale('ko-KR'), 'ko');
  assert.equal(detectLocale('ja-JP'), 'ja');
  assert.equal(detectLocale('fr-CA'), 'fr');
  assert.equal(detectLocale('es-ES'), 'es');
  assert.equal(detectLocale('de-AT'), 'de');
  assert.equal(detectLocale('pt-BR'), 'pt');
  assert.equal(detectLocale('ru-RU'), 'ru');
  assert.equal(detectLocale('en-GB'), 'en');
  assert.equal(detectLocale('xx-Unknown'), 'en');
});

test('demo data renders cleanly in all 9 supported locales', () => {
  for (const locale of SUPPORTED_LOCALES) {
    const portfolio = getDemoPortfolio(locale, true);
    assert.equal(portfolio.epics.length, 4);
    assert.ok(portfolio.epics[0].title.length > 0);

    const epicView = getDemoEpicView(locale, 'demo-launch', 'all');
    assert.ok(epicView.nodes.length > 0);

    const detail = getDemoIssueDetail(locale, 'demo-launch.5');
    assert.ok(detail.description.length > 0);
    assert.ok(detail.acceptance_criteria.length > 0);
  }
});
