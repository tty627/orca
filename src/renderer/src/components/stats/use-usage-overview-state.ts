import { useMemo, useState } from 'react'
import { useTranslate } from '@/i18n/use-translate'
import { runWithFinally } from '@/lib/run-with-finally'
import { useAppStore } from '../../store'
import { useUsageObservation } from '../../store/slices/usage/use-usage-observation'
import { usageFailureMessage } from './usage-failure-message'
import { getRecentUsageDays } from './usage-overview-daily-series'
import { buildUsageOverview } from './usage-overview-model'
import {
  buildUsageOverviewModelRows,
  resolveSharedOverviewValue,
  type UsageOverviewRange,
  type UsageOverviewScope
} from './usage-overview-model-breakdown'
import type { UsageProviderId } from './usage-overview-types'

const RECENT_DAY_COUNT = 42

export function useUsageOverviewState() {
  const t = useTranslate()
  const claudeFailure = useAppStore((s) => s.claudeUsageFailure)
  const claudeScanState = useAppStore((s) => s.claudeUsageScanState)
  const claudeSummary = useAppStore((s) => s.claudeUsageSummary)
  const claudeDaily = useAppStore((s) => s.claudeUsageDaily)
  const claudeModelBreakdown = useAppStore((s) => s.claudeUsageModelBreakdown)
  const claudeScope = useAppStore((s) => s.claudeUsageScope)
  const claudeRange = useAppStore((s) => s.claudeUsageRange)

  const codexFailure = useAppStore((s) => s.codexUsageFailure)
  const codexScanState = useAppStore((s) => s.codexUsageScanState)
  const codexSummary = useAppStore((s) => s.codexUsageSummary)
  const codexDaily = useAppStore((s) => s.codexUsageDaily)
  const codexModelBreakdown = useAppStore((s) => s.codexUsageModelBreakdown)
  const codexScope = useAppStore((s) => s.codexUsageScope)
  const codexRange = useAppStore((s) => s.codexUsageRange)

  const openCodeFailure = useAppStore((s) => s.openCodeUsageFailure)
  const openCodeScanState = useAppStore((s) => s.openCodeUsageScanState)
  const openCodeSummary = useAppStore((s) => s.openCodeUsageSummary)
  const openCodeDaily = useAppStore((s) => s.openCodeUsageDaily)
  const openCodeModelBreakdown = useAppStore((s) => s.openCodeUsageModelBreakdown)
  const openCodeScope = useAppStore((s) => s.openCodeUsageScope)
  const openCodeRange = useAppStore((s) => s.openCodeUsageRange)

  const museFailure = useAppStore((s) => s.museUsageFailure)
  const museScanState = useAppStore((s) => s.museUsageScanState)
  const museSummary = useAppStore((s) => s.museUsageSummary)
  const museDaily = useAppStore((s) => s.museUsageDaily)
  const museModelBreakdown = useAppStore((s) => s.museUsageModelBreakdown)
  const museScope = useAppStore((s) => s.museUsageScope)
  const museRange = useAppStore((s) => s.museUsageRange)

  const antigravityFailure = useAppStore((s) => s.antigravityUsageFailure)
  const antigravityScanState = useAppStore((s) => s.antigravityUsageScanState)
  const antigravitySummary = useAppStore((s) => s.antigravityUsageSummary)
  const antigravityDaily = useAppStore((s) => s.antigravityUsageDaily)
  const antigravityModelBreakdown = useAppStore((s) => s.antigravityUsageModelBreakdown)
  const antigravityScope = useAppStore((s) => s.antigravityUsageScope)
  const antigravityRange = useAppStore((s) => s.antigravityUsageRange)

  const observeClaudeUsage = useAppStore((s) => s.observeClaudeUsage)
  const observeCodexUsage = useAppStore((s) => s.observeCodexUsage)
  const observeOpenCodeUsage = useAppStore((s) => s.observeOpenCodeUsage)
  const observeMuseUsage = useAppStore((s) => s.observeMuseUsage)
  const observeAntigravityUsage = useAppStore((s) => s.observeAntigravityUsage)

  const refreshClaudeUsage = useAppStore((s) => s.refreshClaudeUsage)
  const refreshCodexUsage = useAppStore((s) => s.refreshCodexUsage)
  const refreshOpenCodeUsage = useAppStore((s) => s.refreshOpenCodeUsage)
  const refreshMuseUsage = useAppStore((s) => s.refreshMuseUsage)
  const refreshAntigravityUsage = useAppStore((s) => s.refreshAntigravityUsage)

  const setClaudeUsageEnabled = useAppStore((s) => s.setClaudeUsageEnabled)
  const setCodexUsageEnabled = useAppStore((s) => s.setCodexUsageEnabled)
  const setOpenCodeUsageEnabled = useAppStore((s) => s.setOpenCodeUsageEnabled)
  const setMuseUsageEnabled = useAppStore((s) => s.setMuseUsageEnabled)
  const setAntigravityUsageEnabled = useAppStore((s) => s.setAntigravityUsageEnabled)

  const setClaudeUsageScope = useAppStore((s) => s.setClaudeUsageScope)
  const setCodexUsageScope = useAppStore((s) => s.setCodexUsageScope)
  const setOpenCodeUsageScope = useAppStore((s) => s.setOpenCodeUsageScope)
  const setMuseUsageScope = useAppStore((s) => s.setMuseUsageScope)
  const setAntigravityUsageScope = useAppStore((s) => s.setAntigravityUsageScope)

  const setClaudeUsageRange = useAppStore((s) => s.setClaudeUsageRange)
  const setCodexUsageRange = useAppStore((s) => s.setCodexUsageRange)
  const setOpenCodeUsageRange = useAppStore((s) => s.setOpenCodeUsageRange)
  const setMuseUsageRange = useAppStore((s) => s.setMuseUsageRange)
  const setAntigravityUsageRange = useAppStore((s) => s.setAntigravityUsageRange)

  const refreshRateLimits = useAppStore((s) => s.refreshRateLimits)
  const recordFeatureInteraction = useAppStore((s) => s.recordFeatureInteraction)
  const [isLimitsRefreshing, setIsLimitsRefreshing] = useState(false)

  useUsageObservation(observeClaudeUsage)
  useUsageObservation(observeCodexUsage)
  useUsageObservation(observeOpenCodeUsage)
  useUsageObservation(observeMuseUsage)
  useUsageObservation(observeAntigravityUsage)

  const overview = useMemo(
    () =>
      buildUsageOverview(
        {
          claude: { scanState: claudeScanState, summary: claudeSummary, daily: claudeDaily },
          codex: { scanState: codexScanState, summary: codexSummary, daily: codexDaily },
          opencode: {
            scanState: openCodeScanState,
            summary: openCodeSummary,
            daily: openCodeDaily
          },
          muse: { scanState: museScanState, summary: museSummary, daily: museDaily },
          antigravity: {
            scanState: antigravityScanState,
            summary: antigravitySummary,
            daily: antigravityDaily
          }
        },
        t
      ),
    [
      antigravityDaily,
      antigravityScanState,
      antigravitySummary,
      claudeDaily,
      claudeScanState,
      claudeSummary,
      codexDaily,
      codexScanState,
      codexSummary,
      museDaily,
      museScanState,
      museSummary,
      openCodeDaily,
      openCodeScanState,
      openCodeSummary,
      t
    ]
  )

  const modelRows = useMemo(
    () =>
      buildUsageOverviewModelRows(
        {
          claude: { enabled: claudeScanState?.enabled ?? false, rows: claudeModelBreakdown },
          codex: { enabled: codexScanState?.enabled ?? false, rows: codexModelBreakdown },
          opencode: { enabled: openCodeScanState?.enabled ?? false, rows: openCodeModelBreakdown },
          muse: { enabled: museScanState?.enabled ?? false, rows: museModelBreakdown },
          antigravity: {
            enabled: antigravityScanState?.enabled ?? false,
            rows: antigravityModelBreakdown
          }
        },
        t
      ),
    [
      antigravityModelBreakdown,
      antigravityScanState?.enabled,
      claudeModelBreakdown,
      claudeScanState?.enabled,
      codexModelBreakdown,
      codexScanState?.enabled,
      museModelBreakdown,
      museScanState?.enabled,
      openCodeModelBreakdown,
      openCodeScanState?.enabled,
      t
    ]
  )

  const recentDays = useMemo(
    () => getRecentUsageDays(overview.daily, RECENT_DAY_COUNT),
    [overview.daily]
  )

  const sharedScope = resolveSharedOverviewValue<UsageOverviewScope>(
    [
      { enabled: claudeScanState?.enabled ?? false, value: claudeScope },
      { enabled: codexScanState?.enabled ?? false, value: codexScope },
      { enabled: openCodeScanState?.enabled ?? false, value: openCodeScope },
      { enabled: museScanState?.enabled ?? false, value: museScope },
      { enabled: antigravityScanState?.enabled ?? false, value: antigravityScope }
    ],
    'orca'
  )

  const sharedRange = resolveSharedOverviewValue<UsageOverviewRange>(
    [
      { enabled: claudeScanState?.enabled ?? false, value: claudeRange },
      { enabled: codexScanState?.enabled ?? false, value: codexRange },
      { enabled: openCodeScanState?.enabled ?? false, value: openCodeRange },
      { enabled: museScanState?.enabled ?? false, value: museRange },
      { enabled: antigravityScanState?.enabled ?? false, value: antigravityRange }
    ],
    '30d'
  )

  const failureGroups = new Map<string, string[]>()
  for (const { name, message } of [
    { name: 'Claude', message: usageFailureMessage(claudeFailure, t) },
    { name: 'Codex', message: usageFailureMessage(codexFailure, t) },
    { name: 'OpenCode', message: usageFailureMessage(openCodeFailure, t) },
    { name: 'Muse', message: usageFailureMessage(museFailure, t) },
    { name: 'Antigravity', message: usageFailureMessage(antigravityFailure, t) }
  ]) {
    if (message) {
      failureGroups.set(message, [...(failureGroups.get(message) ?? []), name])
    }
  }

  const knownProviders = {
    claude: claudeScanState,
    codex: codexScanState,
    opencode: openCodeScanState,
    muse: museScanState,
    antigravity: antigravityScanState
  }
  const allProvidersKnown = Object.values(knownProviders).every(Boolean)
  const isScanning = overview.providers.some((provider) => provider.isScanning)
  const canRefreshProviders =
    overview.hasAnyEnabledProvider ||
    failureGroups.size > 0 ||
    Object.values(knownProviders).some((state) => !state)

  const setProviderEnabled = (provider: UsageProviderId, enabled: boolean): void => {
    recordFeatureInteraction('usage-tracking')
    if (provider === 'claude') {
      void setClaudeUsageEnabled(enabled)
    } else if (provider === 'codex') {
      void setCodexUsageEnabled(enabled)
    } else if (provider === 'opencode') {
      void setOpenCodeUsageEnabled(enabled)
    } else if (provider === 'muse') {
      void setMuseUsageEnabled(enabled)
    } else {
      void setAntigravityUsageEnabled(enabled)
    }
  }

  const setScopeAll = (scope: UsageOverviewScope): void => {
    void Promise.all([
      setClaudeUsageScope(scope),
      setCodexUsageScope(scope),
      setOpenCodeUsageScope(scope),
      setMuseUsageScope(scope),
      setAntigravityUsageScope(scope)
    ])
  }

  const setRangeAll = (range: UsageOverviewRange): void => {
    void Promise.all([
      setClaudeUsageRange(range),
      setCodexUsageRange(range),
      setOpenCodeUsageRange(range),
      setMuseUsageRange(range),
      setAntigravityUsageRange(range)
    ])
  }

  const refreshProviders = (): void => {
    void Promise.all([
      claudeScanState?.enabled || claudeFailure || !claudeScanState
        ? refreshClaudeUsage()
        : Promise.resolve(),
      codexScanState?.enabled || codexFailure || !codexScanState
        ? refreshCodexUsage()
        : Promise.resolve(),
      openCodeScanState?.enabled || openCodeFailure || !openCodeScanState
        ? refreshOpenCodeUsage()
        : Promise.resolve(),
      museScanState?.enabled || museFailure || !museScanState
        ? refreshMuseUsage()
        : Promise.resolve(),
      antigravityScanState?.enabled || antigravityFailure || !antigravityScanState
        ? refreshAntigravityUsage()
        : Promise.resolve()
    ])
  }

  const refreshLimits = async (): Promise<void> => {
    if (isLimitsRefreshing) {
      return
    }
    setIsLimitsRefreshing(true)
    await runWithFinally(
      () => refreshRateLimits(),
      () => setIsLimitsRefreshing(false)
    )
  }

  return {
    overview,
    modelRows,
    recentDays,
    sharedScope,
    sharedRange,
    failures: [...failureGroups.entries()],
    knownProviders,
    allProvidersKnown,
    isScanning,
    isLimitsRefreshing,
    canRefreshProviders,
    setProviderEnabled,
    setScopeAll,
    setRangeAll,
    refreshProviders,
    refreshLimits
  }
}
