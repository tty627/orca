import { describe, expect, it } from 'vitest'
import { buildUsageOverview } from './usage-overview-model'
import {
  buildUsageOverviewCostSummary,
  buildUsageOverviewModelRows,
  filterAndSortOverviewModels,
  resolveSharedOverviewValue
} from './usage-overview-model-breakdown'
import type { Translate } from '@/i18n/use-translate'
import type { UsageOverviewInput } from './usage-overview-types'

const identityTranslate: Translate = (_key, defaultValue) => defaultValue

describe('usage-overview-model-breakdown', () => {
  it('merges enabled provider breakdowns with accurate token and cache semantics', () => {
    const rows = buildUsageOverviewModelRows(
      {
        claude: {
          enabled: true,
          rows: [
            {
              key: 'claude-sonnet-4',
              label: 'claude-sonnet-4',
              sessions: 3,
              turns: 20,
              inputTokens: 1000,
              outputTokens: 500,
              cacheReadTokens: 8000,
              cacheWriteTokens: 1000,
              estimatedCostUsd: 0.42
            }
          ]
        },
        codex: {
          enabled: false,
          rows: [
            {
              key: 'gpt-5',
              label: 'gpt-5',
              sessions: 2,
              events: 10,
              inputTokens: 5000,
              cachedInputTokens: 4000,
              outputTokens: 500,
              reasoningOutputTokens: 200,
              totalTokens: 5500,
              estimatedCostUsd: 0.15,
              hasInferredPricing: true
            }
          ]
        },
        opencode: { enabled: true, rows: [] },
        muse: {
          enabled: true,
          rows: [
            {
              key: 'muse-1',
              label: 'muse-1',
              sessions: 1,
              events: 4,
              inputTokens: 2000,
              cachedInputTokens: 500,
              outputTokens: 400,
              reasoningOutputTokens: 100,
              totalTokens: 2400
            }
          ]
        },
        antigravity: {
          enabled: true,
          rows: [
            {
              key: 'gemini-4-neon-xhigh',
              label: 'gemini-4-neon-xhigh',
              sessions: 5,
              events: 60,
              inputTokens: 10000,
              cachedInputTokens: 8000,
              cacheWriteInputTokens: 1000,
              outputTokens: 2000,
              reasoningOutputTokens: 800,
              totalTokens: 12000,
              estimatedCostUsd: null
            }
          ]
        }
      },
      identityTranslate
    )

    // Disabled Codex provider is omitted.
    expect(rows.map((row) => row.id)).toEqual([
      'claude:claude-sonnet-4',
      'muse:muse-1',
      'antigravity:gemini-4-neon-xhigh'
    ])

    const claude = rows[0]
    expect(claude.totalTokens).toBe(10500)
    expect(claude.newInputTokens).toBe(1000)
    expect(claude.cacheTokens).toBe(9000)
    expect(claude.cacheShare).toBeCloseTo(0.9)

    const antigravity = rows[2]
    expect(antigravity.totalTokens).toBe(12000)
    expect(antigravity.newInputTokens).toBe(2000)
    expect(antigravity.cacheTokens).toBe(8000)
    expect(antigravity.cacheShare).toBeCloseTo(0.8)
    expect(antigravity.estimatedCostUsd).toBeNull()
  })

  it('filters by model or provider and places priced models ahead of unpriced in cost sort', () => {
    const rows = buildUsageOverviewModelRows(
      {
        claude: {
          enabled: true,
          rows: [
            {
              key: 'claude-opus-4',
              label: 'claude-opus-4',
              sessions: 2,
              turns: 8,
              inputTokens: 2000,
              outputTokens: 1000,
              cacheReadTokens: 0,
              cacheWriteTokens: 0,
              estimatedCostUsd: 1.25
            }
          ]
        },
        codex: {
          enabled: true,
          rows: [
            {
              key: 'gpt-5-codex',
              label: 'gpt-5-codex',
              sessions: 6,
              events: 40,
              inputTokens: 4000,
              cachedInputTokens: 1000,
              outputTokens: 1000,
              reasoningOutputTokens: 200,
              totalTokens: 5000,
              estimatedCostUsd: 0.3,
              hasInferredPricing: false
            }
          ]
        },
        opencode: { enabled: false, rows: [] },
        muse: { enabled: false, rows: [] },
        antigravity: {
          enabled: true,
          rows: [
            {
              key: 'gemini-4-neon',
              label: 'gemini-4-neon',
              sessions: 9,
              events: 100,
              inputTokens: 50000,
              cachedInputTokens: 40000,
              cacheWriteInputTokens: 0,
              outputTokens: 5000,
              reasoningOutputTokens: 2000,
              totalTokens: 55000,
              estimatedCostUsd: null
            }
          ]
        }
      },
      identityTranslate
    )

    expect(filterAndSortOverviewModels(rows, '', 'tokens').map((r) => r.modelKey)).toEqual([
      'gemini-4-neon',
      'gpt-5-codex',
      'claude-opus-4'
    ])
    expect(filterAndSortOverviewModels(rows, '', 'cost').map((r) => r.modelKey)).toEqual([
      'claude-opus-4',
      'gpt-5-codex',
      'gemini-4-neon'
    ])
    expect(filterAndSortOverviewModels(rows, '', 'sessions').map((r) => r.modelKey)).toEqual([
      'gemini-4-neon',
      'gpt-5-codex',
      'claude-opus-4'
    ])
    expect(
      filterAndSortOverviewModels(rows, 'antigravity', 'tokens').map((r) => r.modelKey)
    ).toEqual(['gemini-4-neon'])
  })

  it('summarizes cost KPIs and unpriced token volume accurately', () => {
    const overviewInput: UsageOverviewInput = {
      claude: {
        scanState: {
          enabled: true,
          isScanning: false,
          lastScanStartedAt: 1,
          lastScanCompletedAt: 2,
          lastScanError: null,
          hasAnyClaudeData: true
        },
        summary: {
          scope: 'all',
          range: '30d',
          sessions: 2,
          turns: 10,
          zeroCacheReadTurns: 0,
          inputTokens: 1000,
          outputTokens: 500,
          cacheReadTokens: 0,
          cacheWriteTokens: 0,
          cacheReuseRate: 0,
          estimatedCostUsd: 4,
          hasUnpricedModels: false,
          topModel: 'claude-sonnet-4',
          topProject: 'orca',
          hasAnyClaudeData: true
        },
        daily: [
          {
            day: '2026-11-28',
            inputTokens: 500,
            outputTokens: 250,
            cacheReadTokens: 0,
            cacheWriteTokens: 0
          },
          {
            day: '2026-11-29',
            inputTokens: 500,
            outputTokens: 250,
            cacheReadTokens: 0,
            cacheWriteTokens: 0
          }
        ]
      },
      codex: { scanState: null, summary: null, daily: [] },
      opencode: { scanState: null, summary: null, daily: [] },
      muse: { scanState: null, summary: null, daily: [] },
      antigravity: {
        scanState: {
          enabled: true,
          isScanning: false,
          lastScanStartedAt: 1,
          lastScanCompletedAt: 2,
          lastScanError: null,
          hasAnyAntigravityData: true
        },
        summary: {
          scope: 'all',
          range: '30d',
          sessions: 4,
          events: 30,
          inputTokens: 9000,
          cachedInputTokens: 6000,
          cacheWriteInputTokens: 0,
          outputTokens: 1000,
          reasoningOutputTokens: 300,
          totalTokens: 10000,
          estimatedCostUsd: null,
          hasUnpricedModels: true,
          topModel: 'gemini-4-neon',
          topProject: 'orca',
          hasAnyAntigravityData: true
        },
        daily: [
          {
            day: '2026-11-29',
            inputTokens: 9000,
            cachedInputTokens: 6000,
            cacheWriteInputTokens: 0,
            outputTokens: 1000,
            reasoningOutputTokens: 300,
            totalTokens: 10000
          }
        ]
      }
    }

    const overview = buildUsageOverview(overviewInput, identityTranslate)
    const models = buildUsageOverviewModelRows(
      {
        claude: {
          enabled: true,
          rows: [
            {
              key: 'claude-sonnet-4',
              label: 'claude-sonnet-4',
              sessions: 2,
              turns: 10,
              inputTokens: 1000,
              outputTokens: 500,
              cacheReadTokens: 0,
              cacheWriteTokens: 0,
              estimatedCostUsd: 4
            }
          ]
        },
        codex: { enabled: false, rows: [] },
        opencode: { enabled: false, rows: [] },
        muse: { enabled: false, rows: [] },
        antigravity: {
          enabled: true,
          rows: [
            {
              key: 'gemini-4-neon',
              label: 'gemini-4-neon',
              sessions: 4,
              events: 30,
              inputTokens: 9000,
              cachedInputTokens: 6000,
              cacheWriteInputTokens: 0,
              outputTokens: 1000,
              reasoningOutputTokens: 300,
              totalTokens: 10000,
              estimatedCostUsd: null
            }
          ]
        }
      },
      identityTranslate
    )

    const costSummary = buildUsageOverviewCostSummary(overview, models)
    expect(costSummary.totalCostUsd).toBe(4)
    expect(costSummary.pricedProviderCount).toBe(1)
    expect(costSummary.dataProviderCount).toBe(2)
    expect(costSummary.avgCostPerActiveDayUsd).toBe(2)
    expect(costSummary.unpricedTokens).toBe(10000)
    expect(costSummary.hasUnpricedTokens).toBe(true)

    expect(
      resolveSharedOverviewValue(
        [
          { enabled: false, value: 'orca' },
          { enabled: true, value: 'all' },
          { enabled: true, value: 'all' }
        ],
        'orca'
      )
    ).toBe('all')
  })
})
