import type { ClaudeUsageBreakdownRow } from '../../../../shared/agent-usage/analytics/claude-usage-types'
import type { CodexUsageBreakdownRow } from '../../../../shared/agent-usage/analytics/codex-usage-types'
import type { OpenCodeUsageBreakdownRow } from '../../../../shared/agent-usage/analytics/opencode-usage-types'
import type { MuseUsageBreakdownRow } from '../../../../shared/agent-usage/analytics/muse-usage-types'
import type { AntigravityUsageBreakdownRow } from '../../../../shared/agent-usage/analytics/antigravity-usage-types'
import type { UsageOverviewModel, UsageProviderId } from './usage-overview-types'
import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'

export type UsageOverviewScope = 'orca' | 'all'
export type UsageOverviewRange = '7d' | '30d' | '90d' | 'all'
export type UsageOverviewView = 'tokens' | 'cost' | 'limits'
export type UsageOverviewModelSort = 'tokens' | 'cost' | 'sessions'

export type UsageOverviewModelRow = {
  id: string
  providerId: UsageProviderId
  providerLabel: string
  modelKey: string
  modelLabel: string
  sessions: number
  activityCount: number
  activityLabel: 'turns' | 'events'
  totalTokens: number
  newInputTokens: number
  outputTokens: number
  cacheTokens: number
  cacheShare: number | null
  estimatedCostUsd: number | null
  hasInferredPricing: boolean
}

export type UsageOverviewModelBreakdownInput = {
  claude: { enabled: boolean; rows: ClaudeUsageBreakdownRow[] }
  codex: { enabled: boolean; rows: CodexUsageBreakdownRow[] }
  opencode: { enabled: boolean; rows: OpenCodeUsageBreakdownRow[] }
  muse: { enabled: boolean; rows: MuseUsageBreakdownRow[] }
  antigravity: { enabled: boolean; rows: AntigravityUsageBreakdownRow[] }
}

export type UsageOverviewCostSummary = {
  totalCostUsd: number | null
  pricedProviderCount: number
  dataProviderCount: number
  avgCostPerActiveDayUsd: number | null
  unpricedTokens: number
  hasUnpricedTokens: boolean
}

type InclusiveInputBreakdownRow = {
  key: string
  label: string
  sessions: number
  events: number
  inputTokens: number
  cachedInputTokens: number
  outputTokens: number
  totalTokens: number
  estimatedCostUsd?: number | null
  hasInferredPricing?: boolean
}

function computeCacheShare(newInputTokens: number, cacheTokens: number): number | null {
  const denominator = newInputTokens + cacheTokens
  return denominator > 0 ? cacheTokens / denominator : null
}

function normalizeClaudeRows(
  rows: ClaudeUsageBreakdownRow[],
  providerLabel: string
): UsageOverviewModelRow[] {
  return rows.map((row) => {
    const cacheTokens = row.cacheReadTokens + row.cacheWriteTokens
    const newInputTokens = Math.max(row.inputTokens, 0)
    return {
      id: `claude:${row.key}`,
      providerId: 'claude',
      providerLabel,
      modelKey: row.key,
      modelLabel: row.label,
      sessions: row.sessions,
      activityCount: row.turns,
      activityLabel: 'turns',
      totalTokens: newInputTokens + row.outputTokens + cacheTokens,
      newInputTokens,
      outputTokens: row.outputTokens,
      cacheTokens,
      cacheShare: computeCacheShare(newInputTokens, cacheTokens),
      estimatedCostUsd: row.estimatedCostUsd,
      hasInferredPricing: false
    }
  })
}

function normalizeInclusiveInputRows(
  providerId: Exclude<UsageProviderId, 'claude'>,
  providerLabel: string,
  rows: readonly InclusiveInputBreakdownRow[]
): UsageOverviewModelRow[] {
  return rows.map((row) => {
    const cacheTokens = Math.max(row.cachedInputTokens, 0)
    const newInputTokens = Math.max(row.inputTokens - cacheTokens, 0)
    return {
      id: `${providerId}:${row.key}`,
      providerId,
      providerLabel,
      modelKey: row.key,
      modelLabel: row.label,
      sessions: row.sessions,
      activityCount: row.events,
      activityLabel: 'events',
      totalTokens: row.totalTokens,
      newInputTokens,
      outputTokens: row.outputTokens,
      cacheTokens,
      cacheShare: computeCacheShare(newInputTokens, cacheTokens),
      estimatedCostUsd: row.estimatedCostUsd ?? null,
      hasInferredPricing: row.hasInferredPricing ?? false
    }
  })
}

export function buildUsageOverviewModelRows(
  input: UsageOverviewModelBreakdownInput,
  t: Translate = translate
): UsageOverviewModelRow[] {
  const rows: UsageOverviewModelRow[] = []
  if (input.claude.enabled) {
    rows.push(
      ...normalizeClaudeRows(
        input.claude.rows,
        t('auto.components.stats.usage.overview.model.544d6d4c16', 'Claude')
      )
    )
  }
  if (input.codex.enabled) {
    rows.push(
      ...normalizeInclusiveInputRows(
        'codex',
        t('auto.components.stats.usage.overview.model.eb220d193b', 'Codex'),
        input.codex.rows
      )
    )
  }
  if (input.opencode.enabled) {
    rows.push(
      ...normalizeInclusiveInputRows(
        'opencode',
        t('auto.components.stats.usage.overview.model.bc474051e5', 'OpenCode'),
        input.opencode.rows
      )
    )
  }
  if (input.muse.enabled) {
    rows.push(
      ...normalizeInclusiveInputRows(
        'muse',
        t('auto.lib.agent.catalog.muse_label', 'Muse'),
        input.muse.rows
      )
    )
  }
  if (input.antigravity.enabled) {
    rows.push(
      ...normalizeInclusiveInputRows(
        'antigravity',
        t('auto.components.stats.StatsPane.antigravityUsageTab', 'Antigravity'),
        input.antigravity.rows
      )
    )
  }
  return rows.filter((row) => row.totalTokens > 0 || row.sessions > 0)
}

export function filterAndSortOverviewModels(
  rows: readonly UsageOverviewModelRow[],
  query: string,
  sort: UsageOverviewModelSort
): UsageOverviewModelRow[] {
  const normalizedQuery = query.trim().toLowerCase()
  const filtered =
    normalizedQuery.length === 0
      ? [...rows]
      : rows.filter(
          (row) =>
            row.modelLabel.toLowerCase().includes(normalizedQuery) ||
            row.modelKey.toLowerCase().includes(normalizedQuery) ||
            row.providerLabel.toLowerCase().includes(normalizedQuery) ||
            row.providerId.toLowerCase().includes(normalizedQuery)
        )

  return filtered.sort((left, right) => {
    if (sort === 'cost') {
      const leftCost = left.estimatedCostUsd ?? -1
      const rightCost = right.estimatedCostUsd ?? -1
      if (rightCost !== leftCost) {
        return rightCost - leftCost
      }
      return right.totalTokens - left.totalTokens
    }
    if (sort === 'sessions') {
      if (right.sessions !== left.sessions) {
        return right.sessions - left.sessions
      }
      return right.totalTokens - left.totalTokens
    }
    if (right.totalTokens !== left.totalTokens) {
      return right.totalTokens - left.totalTokens
    }
    return left.modelLabel.localeCompare(right.modelLabel)
  })
}

export function buildUsageOverviewCostSummary(
  overview: UsageOverviewModel,
  models: readonly UsageOverviewModelRow[]
): UsageOverviewCostSummary {
  const pricedProviderCount = overview.providers.filter(
    (provider) => provider.enabled && provider.hasData && provider.estimatedCostUsd !== null
  ).length
  const unpricedModelTokens = models.reduce(
    (sum, row) => (row.estimatedCostUsd === null ? sum + row.totalTokens : sum),
    0
  )
  const fallbackUnpricedTokens =
    models.length > 0
      ? unpricedModelTokens
      : overview.providers.reduce(
          (sum, provider) =>
            provider.enabled && provider.hasData && provider.estimatedCostUsd === null
              ? sum + provider.totalTokens
              : sum,
          0
        )
  const avgCostPerActiveDayUsd =
    overview.estimatedCostUsd !== null && overview.activeDays > 0
      ? overview.estimatedCostUsd / overview.activeDays
      : null

  return {
    totalCostUsd: overview.estimatedCostUsd,
    pricedProviderCount,
    dataProviderCount: overview.dataProviderCount,
    avgCostPerActiveDayUsd,
    unpricedTokens: fallbackUnpricedTokens,
    hasUnpricedTokens: fallbackUnpricedTokens > 0
  }
}

export function resolveSharedOverviewValue<T extends string>(
  entries: readonly { enabled: boolean; value: T }[],
  fallback: T
): T {
  const enabledEntries = entries.filter((entry) => entry.enabled)
  const candidates = enabledEntries.length > 0 ? enabledEntries : entries
  if (candidates.length === 0) {
    return fallback
  }
  const counts = new Map<T, number>()
  for (const entry of candidates) {
    counts.set(entry.value, (counts.get(entry.value) ?? 0) + 1)
  }
  let bestValue = candidates[0].value
  let bestCount = 0
  for (const [value, count] of counts) {
    if (count > bestCount) {
      bestValue = value
      bestCount = count
    }
  }
  return bestValue
}
