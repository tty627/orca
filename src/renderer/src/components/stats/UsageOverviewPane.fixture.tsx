import { defineFixture } from '../../component-fixtures/component-fixture'
import { useAppStore } from '@/store'
import { AntigravityUsagePane } from './AntigravityUsagePane'
import { UsageOverviewModelTable } from './UsageOverviewModelTable'
import { buildUsageOverviewModelRows } from './usage-overview-model-breakdown'
import { UsageOverviewPane } from './UsageOverviewPane'

const NOW = Date.UTC(2026, 10, 29, 12, 0, 0)
const NOOP_OBSERVE = (): (() => void) => () => {}
const NOOP_ASYNC = async (): Promise<void> => {}
const DAYS = [
  '2026-11-22',
  '2026-11-23',
  '2026-11-24',
  '2026-11-25',
  '2026-11-26',
  '2026-11-27',
  '2026-11-28',
  '2026-11-29'
]

function scanOk(enabled: boolean) {
  return {
    enabled,
    isScanning: false,
    lastScanStartedAt: enabled ? NOW - 2000 : null,
    lastScanCompletedAt: enabled ? NOW : null,
    lastScanError: null
  }
}

function seedUsageOverviewStore(): void {
  useAppStore.setState((state) => ({
    observeClaudeUsage: NOOP_OBSERVE,
    observeCodexUsage: NOOP_OBSERVE,
    observeOpenCodeUsage: NOOP_OBSERVE,
    observeMuseUsage: NOOP_OBSERVE,
    observeAntigravityUsage: NOOP_OBSERVE,
    fetchRateLimits: NOOP_ASYNC,
    claudeUsageScope: 'all',
    claudeUsageRange: '30d',
    codexUsageScope: 'all',
    codexUsageRange: '30d',
    openCodeUsageScope: 'all',
    openCodeUsageRange: '30d',
    museUsageScope: 'all',
    museUsageRange: '30d',
    antigravityUsageScope: 'all',
    antigravityUsageRange: '30d',
    claudeUsageScanState: { ...scanOk(true), hasAnyClaudeData: true },
    claudeUsageSummary: {
      scope: 'all',
      range: '30d',
      sessions: 18,
      turns: 240,
      zeroCacheReadTurns: 6,
      inputTokens: 4_200_000,
      outputTokens: 1_900_000,
      cacheReadTokens: 86_000_000,
      cacheWriteTokens: 5_400_000,
      cacheReuseRate: 0.94,
      estimatedCostUsd: 48.72,
      hasUnpricedModels: false,
      topModel: 'claude-sonnet-4-5',
      topProject: 'orca',
      hasAnyClaudeData: true
    },
    claudeUsageDaily: DAYS.map((day, i) => ({
      day,
      inputTokens: 450_000 + i * 40_000,
      outputTokens: 200_000 + i * 20_000,
      cacheReadTokens: 9_000_000 + i * 1_100_000,
      cacheWriteTokens: 600_000 + i * 50_000
    })),
    claudeUsageModelBreakdown: [
      {
        key: 'claude-sonnet-4-5',
        label: 'claude-sonnet-4-5',
        sessions: 14,
        turns: 192,
        inputTokens: 3_400_000,
        outputTokens: 1_500_000,
        cacheReadTokens: 71_000_000,
        cacheWriteTokens: 4_300_000,
        estimatedCostUsd: 35.1
      },
      {
        key: 'claude-opus-4-1',
        label: 'claude-opus-4-1',
        sessions: 4,
        turns: 48,
        inputTokens: 800_000,
        outputTokens: 400_000,
        cacheReadTokens: 15_000_000,
        cacheWriteTokens: 1_100_000,
        estimatedCostUsd: 13.62
      }
    ],
    codexUsageScanState: { ...scanOk(true), hasAnyCodexData: true },
    codexUsageSummary: {
      scope: 'all',
      range: '30d',
      sessions: 12,
      events: 310,
      inputTokens: 62_000_000,
      cachedInputTokens: 54_000_000,
      outputTokens: 2_300_000,
      reasoningOutputTokens: 900_000,
      totalTokens: 64_300_000,
      estimatedCostUsd: 21.45,
      hasUnpricedModels: false,
      topModel: 'gpt-5-codex',
      topProject: 'orca',
      hasAnyCodexData: true
    },
    codexUsageDaily: DAYS.map((day, i) => ({
      day,
      inputTokens: 6_500_000 + i * 700_000,
      cachedInputTokens: 5_600_000 + i * 600_000,
      outputTokens: 260_000 + i * 30_000,
      reasoningOutputTokens: 90_000 + i * 12_000,
      totalTokens: 6_760_000 + i * 730_000
    })),
    codexUsageModelBreakdown: [
      {
        key: 'gpt-5-codex',
        label: 'gpt-5-codex',
        sessions: 12,
        events: 310,
        inputTokens: 62_000_000,
        cachedInputTokens: 54_000_000,
        outputTokens: 2_300_000,
        reasoningOutputTokens: 900_000,
        totalTokens: 64_300_000,
        estimatedCostUsd: 21.45,
        hasInferredPricing: false
      }
    ],
    openCodeUsageScanState: { ...scanOk(false), hasAnyOpenCodeData: false },
    museUsageScanState: { ...scanOk(false), hasAnyMuseData: false },
    antigravityUsageScanState: { ...scanOk(true), hasAnyAntigravityData: true },
    antigravityUsageSummary: {
      scope: 'all',
      range: '30d',
      sessions: 42,
      events: 3820,
      inputTokens: 890_000_000,
      cachedInputTokens: 830_000_000,
      cacheWriteInputTokens: 12_000_000,
      outputTokens: 9_800_000,
      reasoningOutputTokens: 4_100_000,
      totalTokens: 899_800_000,
      estimatedCostUsd: 4.18,
      hasUnpricedModels: true,
      topModel: 'gemini-4-neon-xhigh',
      topProject: 'orca',
      hasAnyAntigravityData: true
    },
    antigravityUsageDaily: DAYS.map((day, i) => ({
      day,
      inputTokens: 76_250_000 + i * 10_000_000,
      cachedInputTokens: 70_000_000 + i * 9_642_857,
      cacheWriteInputTokens: 1_500_000,
      outputTokens: 875_000 + i * 100_000,
      reasoningOutputTokens: 337_500 + i * 50_000,
      totalTokens: 77_125_000 + i * 10_100_000
    })),
    antigravityUsageModelBreakdown: [
      {
        key: 'gemini-4-neon-xhigh',
        label: 'gemini-4-neon-xhigh',
        sessions: 31,
        events: 3120,
        inputTokens: 780_000_000,
        cachedInputTokens: 735_000_000,
        cacheWriteInputTokens: 10_000_000,
        outputTokens: 8_200_000,
        reasoningOutputTokens: 3_600_000,
        totalTokens: 788_200_000,
        estimatedCostUsd: null
      },
      {
        key: 'gemini-2.5-pro',
        label: 'gemini-2.5-pro',
        sessions: 11,
        events: 700,
        inputTokens: 110_000_000,
        cachedInputTokens: 95_000_000,
        cacheWriteInputTokens: 2_000_000,
        outputTokens: 1_600_000,
        reasoningOutputTokens: 500_000,
        totalTokens: 111_600_000,
        estimatedCostUsd: 4.18
      }
    ],
    antigravityUsageProjectBreakdown: [
      {
        key: 'orca',
        label: 'orca',
        sessions: 28,
        events: 2650,
        inputTokens: 610_000_000,
        cachedInputTokens: 570_000_000,
        cacheWriteInputTokens: 8_000_000,
        outputTokens: 6_400_000,
        reasoningOutputTokens: 2_700_000,
        totalTokens: 616_400_000,
        estimatedCostUsd: 2.94
      }
    ],
    antigravityUsageRecentSessions: [
      {
        sessionId: 'agy-session-1',
        lastActiveAt: new Date(NOW - 300_000).toISOString(),
        durationMinutes: 42,
        projectLabel: 'orca',
        model: 'gemini-4-neon-xhigh',
        events: 128,
        inputTokens: 48_000_000,
        cachedInputTokens: 45_200_000,
        cacheWriteInputTokens: 600_000,
        outputTokens: 540_000,
        reasoningOutputTokens: 210_000,
        totalTokens: 48_540_000
      }
    ],
    rateLimits: {
      ...state.rateLimits,
      claude: {
        provider: 'claude',
        session: {
          usedPercent: 34,
          windowMinutes: 300,
          resetsAt: NOW + 90 * 60_000,
          resetDescription: null
        },
        weekly: {
          usedPercent: 52,
          windowMinutes: 10080,
          resetsAt: NOW + 3 * 86_400_000,
          resetDescription: null
        },
        updatedAt: NOW - 60_000,
        error: null,
        status: 'ok'
      },
      codex: {
        provider: 'codex',
        session: {
          usedPercent: 18,
          windowMinutes: 300,
          resetsAt: NOW + 140 * 60_000,
          resetDescription: null
        },
        weekly: {
          usedPercent: 27,
          windowMinutes: 10080,
          resetsAt: NOW + 5 * 86_400_000,
          resetDescription: null
        },
        planType: 'plus',
        updatedAt: NOW - 45_000,
        error: null,
        status: 'ok'
      }
    }
  }))
}

export const tokensView = defineFixture({
  width: 920,
  setup: seedUsageOverviewStore,
  render: () => <UsageOverviewPane onSelectProvider={() => {}} />
})

export const costView = defineFixture({
  width: 920,
  setup: seedUsageOverviewStore,
  render: () => <UsageOverviewPane initialView="cost" onSelectProvider={() => {}} />
})

export const limitsView = defineFixture({
  width: 920,
  setup: seedUsageOverviewStore,
  render: () => <UsageOverviewPane initialView="limits" onSelectProvider={() => {}} />
})

export const modelsTable = defineFixture({
  width: 920,
  setup: seedUsageOverviewStore,
  render: () => {
    const state = useAppStore.getState()
    const rows = buildUsageOverviewModelRows({
      claude: { enabled: true, rows: state.claudeUsageModelBreakdown },
      codex: { enabled: true, rows: state.codexUsageModelBreakdown },
      opencode: { enabled: false, rows: [] },
      muse: { enabled: false, rows: [] },
      antigravity: { enabled: true, rows: state.antigravityUsageModelBreakdown }
    })
    return <UsageOverviewModelTable rows={rows} onSelectProvider={() => {}} />
  }
})

export const antigravityDetail = defineFixture({
  width: 920,
  setup: seedUsageOverviewStore,
  render: () => <AntigravityUsagePane />
})
