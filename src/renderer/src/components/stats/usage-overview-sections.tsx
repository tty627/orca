import { Badge } from '../ui/badge'
import { formatUsageTokens } from './usage-overview-model'
import type { UsageOverviewDailyPoint, UsageOverviewModel } from './usage-overview-types'
import { getIntlLocale } from '@/i18n/i18n'
import { useIntlLocale, useTranslate } from '@/i18n/use-translate'
export { ProviderUsageRow } from './UsageOverviewProviderCard'

const INTENSITY_CLASS: Record<UsageOverviewDailyPoint['intensity'], string> = {
  0: 'border-border/60 bg-muted/40',
  1: 'border-border/60 bg-muted-foreground/20',
  2: 'border-border/60 bg-muted-foreground/35',
  3: 'border-border/60 bg-muted-foreground/55',
  4: 'border-border/60 bg-foreground/75'
}

function formatDayLabel(day: string, intlLocale: string = getIntlLocale()): string {
  const parsed = new Date(`${day}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return day
  }
  return parsed.toLocaleDateString(intlLocale, {
    month: 'short',
    day: 'numeric'
  })
}

export function TokenMixBar({ overview }: { overview: UsageOverviewModel }): React.JSX.Element {
  const t = useTranslate()
  const intlLocale = useIntlLocale()
  const segments = [
    {
      key: 'new-input',
      label: t('auto.components.stats.usage.overview.sections.9365b14a4e', 'New input'),
      value: overview.newInputTokens,
      className: 'bg-sky-500/80'
    },
    {
      key: 'output',
      label: t('auto.components.stats.usage.overview.sections.7f270458af', 'Output'),
      value: overview.outputTokens,
      className: 'bg-emerald-500/80'
    },
    {
      key: 'cache',
      label: t('auto.components.stats.usage.overview.sections.0015facc1f', 'Cache'),
      value: overview.cacheTokens,
      className: 'bg-amber-500/75'
    }
  ]
  // Codex cached input is already part of input; use normalized new/cache buckets to avoid double-counting.
  const mixTotal = segments.reduce((sum, segment) => sum + segment.value, 0)

  return (
    <section className="rounded-lg border border-border/60 bg-card/40 p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {t('auto.components.stats.usage.overview.sections.4ff104da47', 'Token mix')}
          </h4>
          <p className="text-xs text-muted-foreground">
            {t(
              'auto.components.stats.usage.overview.sections.3bc4a01b24',
              'Combined input, output, and cache tokens across enabled providers.'
            )}
          </p>
        </div>
        {overview.reasoningTokens > 0 ? (
          <Badge variant="outline" className="shrink-0">
            {formatUsageTokens(overview.reasoningTokens, intlLocale)}{' '}
            {t('auto.components.stats.usage.overview.sections.e65084cb4b', 'reasoning')}
          </Badge>
        ) : null}
      </div>

      {mixTotal > 0 ? (
        <div
          className="flex h-3 overflow-hidden rounded-full border border-border/60 bg-muted"
          aria-label={t(
            'auto.components.stats.usage.overview.sections.3a795542fa',
            'Combined token mix'
          )}
        >
          {segments.map((segment) =>
            segment.value > 0 ? (
              <div
                key={segment.key}
                className={segment.className}
                style={{ width: `${(segment.value / mixTotal) * 100}%` }}
                aria-label={t(
                  'auto.components.stats.usage.overview.sections.32330a6e66',
                  '{{value0}}: {{value1}} tokens',
                  {
                    value0: segment.label,
                    value1: segment.value.toLocaleString(intlLocale)
                  }
                )}
              />
            ) : null
          )}
        </div>
      ) : (
        <div className="h-3 rounded-full border border-dashed border-border/60 bg-muted/40" />
      )}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
        {segments.map((segment) => (
          <div key={segment.key} className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span className={`size-2 shrink-0 rounded-full ${segment.className}`} />
            <span>
              {segment.label}: {formatUsageTokens(segment.value, intlLocale)}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export function DailyIntensityGrid({
  days,
  bestDay
}: {
  days: UsageOverviewDailyPoint[]
  bestDay: UsageOverviewDailyPoint | null
}): React.JSX.Element {
  const t = useTranslate()
  const intlLocale = useIntlLocale()
  return (
    <section className="rounded-lg border border-border/60 bg-card/40 p-4">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-foreground">
            {t('auto.components.stats.usage.overview.sections.69e2b50427', 'Daily intensity')}
          </h4>
          <p className="text-xs text-muted-foreground">
            {t(
              'auto.components.stats.usage.overview.sections.recentCombinedActivityWithAntigravity',
              'Recent combined Claude, Codex, OpenCode, Muse, and Antigravity token activity.'
            )}
          </p>
        </div>
        {bestDay && bestDay.totalTokens > 0 ? (
          <Badge variant="outline" className="shrink-0">
            {t('auto.components.stats.usage.overview.sections.c424eb3f8e', 'Best:')}{' '}
            {formatDayLabel(bestDay.day, intlLocale)}
          </Badge>
        ) : null}
      </div>

      <div
        className="grid grid-cols-[repeat(14,minmax(0,1fr))] gap-1 sm:grid-cols-[repeat(21,minmax(0,1fr))]"
        aria-label={t(
          'auto.components.stats.usage.overview.sections.52d9221dc0',
          'Recent token activity heatmap'
        )}
      >
        {days.map((day) => (
          <div
            key={day.day}
            className={`aspect-square min-h-3 rounded-[2px] border ${INTENSITY_CLASS[day.intensity]}`}
            aria-label={t(
              'auto.components.stats.usage.overview.sections.32330a6e66',
              '{{value0}}: {{value1}} tokens',
              { value0: day.day, value1: day.totalTokens.toLocaleString(intlLocale) }
            )}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
        <span>{formatDayLabel(days[0]?.day ?? '', intlLocale)}</span>
        <div className="inline-flex items-center gap-1.5">
          <span>{t('auto.components.stats.usage.overview.sections.1dd166c920', 'Less')}</span>
          <div className="flex items-center gap-1" aria-hidden>
            {[0, 1, 2, 3, 4].map((intensity) => (
              <span
                key={intensity}
                className={`size-2.5 rounded-[2px] border ${
                  intensity === 0
                    ? 'border-border bg-muted/60'
                    : INTENSITY_CLASS[intensity as UsageOverviewDailyPoint['intensity']]
                }`}
              />
            ))}
          </div>
          <span>{t('auto.components.stats.usage.overview.sections.f6df0d7d6d', 'More')}</span>
        </div>
        <span>{formatDayLabel(days.at(-1)?.day ?? '', intlLocale)}</span>
      </div>
    </section>
  )
}
