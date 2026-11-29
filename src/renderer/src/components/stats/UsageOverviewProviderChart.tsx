import { useTranslate } from '@/i18n/use-translate'
import { UsageDailyTokenChart } from './UsageDailyTokenChart'
import type { UsageOverviewDailyPoint } from './usage-overview-types'

type UsageOverviewProviderChartProps = {
  daily: UsageOverviewDailyPoint[]
}

export function UsageOverviewProviderChart({
  daily
}: UsageOverviewProviderChartProps): React.JSX.Element | null {
  const t = useTranslate()
  const activeDaily = daily.filter((entry) => entry.totalTokens > 0)
  if (activeDaily.length === 0) {
    return null
  }

  const allSeries = [
    {
      key: 'claude',
      label: t('auto.components.stats.usage.overview.model.544d6d4c16', 'Claude'),
      value: (entry: UsageOverviewDailyPoint) => entry.claudeTokens,
      className: 'bg-orange-500/80'
    },
    {
      key: 'codex',
      label: t('auto.components.stats.usage.overview.model.eb220d193b', 'Codex'),
      value: (entry: UsageOverviewDailyPoint) => entry.codexTokens,
      className: 'bg-emerald-500/80'
    },
    {
      key: 'opencode',
      label: t('auto.components.stats.usage.overview.model.bc474051e5', 'OpenCode'),
      value: (entry: UsageOverviewDailyPoint) => entry.openCodeTokens,
      className: 'bg-sky-500/80'
    },
    {
      key: 'muse',
      label: t('auto.lib.agent.catalog.muse_label', 'Muse'),
      value: (entry: UsageOverviewDailyPoint) => entry.museTokens,
      className: 'bg-violet-500/80'
    },
    {
      key: 'antigravity',
      label: t('auto.components.stats.StatsPane.antigravityUsageTab', 'Antigravity'),
      value: (entry: UsageOverviewDailyPoint) => entry.antigravityTokens,
      className: 'bg-amber-500/80'
    }
  ]
  const activeSeries = allSeries.filter((item) =>
    activeDaily.some((entry) => item.value(entry) > 0)
  )
  if (activeSeries.length === 0) {
    return null
  }

  return (
    <UsageDailyTokenChart
      title={t(
        'auto.components.stats.UsageOverviewProviderChart.title',
        'Daily tokens by provider'
      )}
      description={t(
        'auto.components.stats.UsageOverviewProviderChart.description',
        'Stacked daily token totals across active providers. Toggle chips to compare.'
      )}
      tokensLabel={t('auto.components.stats.CodexUsageDailyChart.e4bdcf0071', 'tokens')}
      daily={activeDaily}
      firstSeriesAt="bottom"
      total={(entry) => entry.totalTokens}
      series={activeSeries}
    />
  )
}
