import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { AgentIcon } from '@/components/agent/icons/AgentIcon'
import { useIntlLocale, useTranslate } from '@/i18n/use-translate'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs'
import { formatUsageCost, formatUsageTokens } from './usage-overview-model'
import {
  filterAndSortOverviewModels,
  type UsageOverviewModelRow,
  type UsageOverviewModelSort
} from './usage-overview-model-breakdown'
import type { UsageProviderId } from './usage-overview-types'

const DEFAULT_VISIBLE_ROWS = 12

function isUsageOverviewModelSort(value: string): value is UsageOverviewModelSort {
  return value === 'tokens' || value === 'cost' || value === 'sessions'
}

function formatCachePercent(value: number | null): string {
  if (value === null) {
    return '—'
  }
  return `${Math.round(value * 100)}%`
}

type UsageOverviewModelTableProps = {
  rows: readonly UsageOverviewModelRow[]
  defaultSort?: UsageOverviewModelSort
  onSelectProvider?: (provider: UsageProviderId) => void
}

export function UsageOverviewModelTable({
  rows,
  defaultSort = 'tokens',
  onSelectProvider
}: UsageOverviewModelTableProps): React.JSX.Element | null {
  const t = useTranslate()
  const intlLocale = useIntlLocale()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<UsageOverviewModelSort>(defaultSort)
  const [expanded, setExpanded] = useState(false)

  const sortedRows = useMemo(
    () => filterAndSortOverviewModels(rows, query, sort),
    [rows, query, sort]
  )
  const totalTokens = useMemo(() => rows.reduce((sum, row) => sum + row.totalTokens, 0), [rows])

  if (rows.length === 0) {
    return null
  }

  const visibleRows = expanded ? sortedRows : sortedRows.slice(0, DEFAULT_VISIBLE_ROWS)
  const hiddenCount = sortedRows.length - visibleRows.length

  return (
    <section
      className="rounded-lg border border-border/60 bg-card/40 p-4"
      data-testid="usage-overview-models"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <h4 className="text-sm font-semibold text-foreground">
            {t('auto.components.stats.UsageOverviewModelTable.title', 'Models across providers')}
          </h4>
          <Badge variant="outline" className="shrink-0">
            {rows.length.toLocaleString(intlLocale)}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-44 sm:w-52">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              density="compact"
              inset="leadingIcon"
              placeholder={t(
                'auto.components.stats.UsageOverviewModelTable.filterPlaceholder',
                'Filter models…'
              )}
              aria-label={t(
                'auto.components.stats.UsageOverviewModelTable.filterAria',
                'Filter models by name or provider'
              )}
            />
          </div>

          <Tabs
            value={sort}
            onValueChange={(next) => {
              if (isUsageOverviewModelSort(next)) {
                setSort(next)
              }
            }}
          >
            <TabsList size="segmented">
              <TabsTrigger value="tokens">
                {t('auto.components.stats.UsageOverviewModelTable.sortTokens', 'Tokens')}
              </TabsTrigger>
              <TabsTrigger value="cost">
                {t('auto.components.stats.UsageOverviewModelTable.sortCost', 'Cost')}
              </TabsTrigger>
              <TabsTrigger value="sessions">
                {t('auto.components.stats.UsageOverviewModelTable.sortSessions', 'Sessions')}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {visibleRows.length === 0 ? (
        <div className="rounded-md border border-dashed border-border/60 px-3 py-5 text-center text-xs text-muted-foreground">
          {t(
            'auto.components.stats.UsageOverviewModelTable.noMatches',
            'No models match "{{query}}".',
            { query: query.trim() }
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="border-b border-border/60 text-left text-muted-foreground">
                <th className="py-2 pr-3 font-medium">
                  {t('auto.components.stats.OpenCodeUsagePane.08c78441b7', 'Model')}
                </th>
                <th className="px-2 py-2 font-medium">
                  {t('auto.components.stats.UsageOverviewModelTable.colProvider', 'Provider')}
                </th>
                <th className="px-2 py-2 text-right font-medium">
                  {t('auto.components.stats.UsageOverviewModelTable.colSessions', 'Sessions')}
                </th>
                <th className="px-2 py-2 text-right font-medium">
                  {t('auto.components.stats.UsageOverviewModelTable.colTokens', 'Tokens')}
                </th>
                <th className="px-2 py-2 text-right font-medium">
                  {t('auto.components.stats.UsageOverviewModelTable.colCache', 'Cache')}
                </th>
                <th className="py-2 pl-2 text-right font-medium">
                  {t('auto.components.stats.UsageOverviewPane.0eaf937335', 'Est. cost')}
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleRows.map((row) => {
                const tokenShare = totalTokens > 0 ? row.totalTokens / totalTokens : 0
                return (
                  <tr key={row.id} className="border-b border-border/40 last:border-b-0">
                    <td className="max-w-64 py-2 pr-3 font-medium text-foreground">
                      <div className="truncate" title={row.modelLabel}>
                        {row.modelLabel}
                      </div>
                      <div className="mt-1 h-1 w-28 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-foreground/65"
                          style={{
                            width: `${Math.max(tokenShare * 100, row.totalTokens > 0 ? 3 : 0)}%`
                          }}
                        />
                      </div>
                    </td>
                    <td className="px-2 py-2 whitespace-nowrap">
                      {onSelectProvider ? (
                        <button
                          type="button"
                          onClick={() => onSelectProvider(row.providerId)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-border/60 bg-background/60 px-2 py-0.5 text-2xs text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                          <AgentIcon agent={row.providerId} size={12} />
                          <span>{row.providerLabel}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                          <AgentIcon agent={row.providerId} size={12} />
                          <span>{row.providerLabel}</span>
                        </span>
                      )}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">
                      <div>{row.sessions.toLocaleString(intlLocale)}</div>
                      <div className="text-3xs text-muted-foreground/75">
                        {row.activityCount.toLocaleString(intlLocale)}{' '}
                        {row.activityLabel === 'turns'
                          ? t('auto.components.stats.ShareUsageCard.6adac63cfe', 'turns')
                          : t('auto.components.stats.ShareUsageCard.960324e9b8', 'events')}
                      </div>
                    </td>
                    <td className="px-2 py-2 text-right font-medium tabular-nums text-foreground">
                      {formatUsageTokens(row.totalTokens, intlLocale)}
                    </td>
                    <td className="px-2 py-2 text-right tabular-nums text-muted-foreground">
                      {formatCachePercent(row.cacheShare)}
                    </td>
                    <td className="py-2 pl-2 text-right tabular-nums whitespace-nowrap">
                      {row.estimatedCostUsd !== null ? (
                        <span className="text-foreground">
                          {row.hasInferredPricing ? '~' : ''}
                          {formatUsageCost(row.estimatedCostUsd)}
                        </span>
                      ) : (
                        <span className="text-muted-foreground/75">
                          {t('auto.components.stats.UsageOverviewModelTable.unpriced', 'Unpriced')}
                        </span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {hiddenCount > 0 ? (
        <div className="mt-3 flex justify-center">
          <Button variant="ghost" size="xs" onClick={() => setExpanded(true)}>
            {t('auto.components.stats.UsageOverviewModelTable.showMore', 'Show {{count}} more', {
              count: hiddenCount
            })}
          </Button>
        </div>
      ) : expanded && sortedRows.length > DEFAULT_VISIBLE_ROWS ? (
        <div className="mt-3 flex justify-center">
          <Button variant="ghost" size="xs" onClick={() => setExpanded(false)}>
            {t('auto.components.stats.UsageOverviewModelTable.showLess', 'Show fewer')}
          </Button>
        </div>
      ) : null}
    </section>
  )
}
