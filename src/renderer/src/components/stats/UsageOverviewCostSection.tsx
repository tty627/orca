import { CalendarDays, Coins, Layers, Sparkles } from 'lucide-react'
import { AgentIcon } from '@/components/agent/icons/AgentIcon'
import { useIntlLocale, useTranslate } from '@/i18n/use-translate'
import { Badge } from '../ui/badge'
import { StatCard } from './StatCard'
import { UsageOverviewModelTable } from './UsageOverviewModelTable'
import { formatUsageCost, formatUsageTokens } from './usage-overview-model'
import {
  buildUsageOverviewCostSummary,
  type UsageOverviewModelRow
} from './usage-overview-model-breakdown'
import type { UsageOverviewModel, UsageProviderId } from './usage-overview-types'

type UsageOverviewCostSectionProps = {
  overview: UsageOverviewModel
  modelRows: readonly UsageOverviewModelRow[]
  onSelectProvider?: (provider: UsageProviderId) => void
}

export function UsageOverviewCostSection({
  overview,
  modelRows,
  onSelectProvider
}: UsageOverviewCostSectionProps): React.JSX.Element {
  const t = useTranslate()
  const intlLocale = useIntlLocale()
  const costSummary = buildUsageOverviewCostSummary(overview, modelRows)
  const providersWithData = overview.providers
    .filter((provider) => provider.enabled && provider.hasData)
    .sort((left, right) => {
      const leftCost = left.estimatedCostUsd ?? -1
      const rightCost = right.estimatedCostUsd ?? -1
      if (rightCost !== leftCost) {
        return rightCost - leftCost
      }
      return right.totalTokens - left.totalTokens
    })

  return (
    <div className="space-y-4" data-testid="usage-overview-cost-view">
      <div className="grid gap-3 @md:grid-cols-2 @4xl:grid-cols-4">
        <StatCard
          label={t(
            'auto.components.stats.UsageOverviewCostSection.estTotalCost',
            'Est. API-equivalent cost'
          )}
          value={formatUsageCost(costSummary.totalCostUsd)}
          icon={<Coins className="size-4" />}
        />
        <StatCard
          label={t(
            'auto.components.stats.UsageOverviewCostSection.avgPerActiveDay',
            'Avg / active day'
          )}
          value={formatUsageCost(costSummary.avgCostPerActiveDayUsd)}
          icon={<CalendarDays className="size-4" />}
        />
        <StatCard
          label={t(
            'auto.components.stats.UsageOverviewCostSection.pricedProviders',
            'Priced providers'
          )}
          value={`${costSummary.pricedProviderCount} / ${costSummary.dataProviderCount}`}
          icon={<Layers className="size-4" />}
        />
        <StatCard
          label={t(
            'auto.components.stats.UsageOverviewCostSection.unpricedTokens',
            'Unpriced tokens'
          )}
          value={formatUsageTokens(costSummary.unpricedTokens, intlLocale)}
          icon={<Sparkles className="size-4" />}
        />
      </div>

      {providersWithData.length > 0 ? (
        <section className="rounded-lg border border-border/60 bg-card/40 p-4">
          <div className="mb-3">
            <h4 className="text-sm font-semibold text-foreground">
              {t(
                'auto.components.stats.UsageOverviewCostSection.costByProvider',
                'Estimated cost by provider'
              )}
            </h4>
            <p className="text-xs text-muted-foreground">
              {t(
                'auto.components.stats.UsageOverviewCostSection.costByProviderNote',
                'API-equivalent estimates from published reference rates. Subscription plans and unpublished models are marked unpriced.'
              )}
            </p>
          </div>

          <div className="space-y-3">
            {providersWithData.map((provider) => {
              const costShare =
                costSummary.totalCostUsd &&
                costSummary.totalCostUsd > 0 &&
                provider.estimatedCostUsd !== null
                  ? provider.estimatedCostUsd / costSummary.totalCostUsd
                  : 0
              return (
                <div key={provider.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex min-w-0 items-center gap-2">
                      {onSelectProvider ? (
                        <button
                          type="button"
                          onClick={() => onSelectProvider(provider.id)}
                          className="inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground hover:underline"
                        >
                          <AgentIcon agent={provider.id} size={13} />
                          <span className="truncate">{provider.label}</span>
                        </button>
                      ) : (
                        <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-foreground">
                          <AgentIcon agent={provider.id} size={13} />
                          <span className="truncate">{provider.label}</span>
                        </span>
                      )}
                      {provider.estimatedCostUsd === null ? (
                        <Badge variant="outline">
                          {t(
                            'auto.components.stats.UsageOverviewCostSection.noPublicPricing',
                            'No public pricing'
                          )}
                        </Badge>
                      ) : provider.hasPartialCost ? (
                        <Badge variant="outline">
                          {t(
                            'auto.components.stats.UsageOverviewCostSection.partialPricing',
                            'Partial pricing'
                          )}
                        </Badge>
                      ) : null}
                    </div>
                    <div className="flex shrink-0 items-center gap-3 tabular-nums">
                      <span className="text-muted-foreground">
                        {formatUsageTokens(provider.totalTokens, intlLocale)}
                      </span>
                      <span className="min-w-14 text-right font-medium text-foreground">
                        {formatUsageCost(provider.estimatedCostUsd)}
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-foreground/75"
                      style={{
                        width: `${
                          provider.estimatedCostUsd !== null && provider.estimatedCostUsd > 0
                            ? Math.max(costShare * 100, 2)
                            : 0
                        }%`
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ) : null}

      <UsageOverviewModelTable
        rows={modelRows}
        defaultSort="cost"
        onSelectProvider={onSelectProvider}
      />
    </div>
  )
}
