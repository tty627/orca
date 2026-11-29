import { useEffect, useState } from 'react'
import { Activity, CalendarDays, Coins, DatabaseZap, Sparkles } from 'lucide-react'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { StatCard } from './StatCard'
import { UsageOverviewCostSection } from './UsageOverviewCostSection'
import { UsageOverviewLimitsSection } from './UsageOverviewLimitsSection'
import { UsageOverviewModelTable } from './UsageOverviewModelTable'
import { UsageOverviewProviderChart } from './UsageOverviewProviderChart'
import { UsageOverviewToolbar } from './UsageOverviewToolbar'
import { formatUsageCost, formatUsageTokens } from './usage-overview-model'
import type { UsageOverviewView } from './usage-overview-model-breakdown'
import { DailyIntensityGrid, ProviderUsageRow, TokenMixBar } from './usage-overview-sections'
import type { UsageProviderId } from './usage-overview-types'
import { useUsageOverviewState } from './use-usage-overview-state'
import { getIntlLocale, translate } from '@/i18n/i18n'
import { useIntlLocale, useTranslate, type Translate } from '@/i18n/use-translate'

function formatPercent(value: number | null): string {
  if (value === null) {
    return 'n/a'
  }
  return `${Math.round(value * 100)}%`
}

function formatUpdatedAt(
  timestamp: number | null,
  t: Translate = translate,
  intlLocale: string = getIntlLocale()
): string {
  if (!timestamp) {
    return t('auto.components.stats.usageFormatters.notScannedYet', 'Not scanned yet')
  }
  return t('auto.components.stats.usageFormatters.updatedAt', 'Updated {{time}}', {
    time: new Date(timestamp).toLocaleString(intlLocale)
  })
}

function isEditableEventTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false
  }
  if (target.isContentEditable) {
    return true
  }
  const tag = target.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    return true
  }
  return Boolean(target.closest('input, textarea, select, [contenteditable="true"], .xterm'))
}

type UsageOverviewPaneProps = {
  hostName?: string | null
  initialView?: UsageOverviewView
  onSelectProvider?: (provider: UsageProviderId) => void
}

export function UsageOverviewPane({
  hostName = null,
  initialView = 'tokens',
  onSelectProvider
}: UsageOverviewPaneProps = {}): React.JSX.Element {
  const t = useTranslate()
  const intlLocale = useIntlLocale()
  const [activeView, setActiveView] = useState<UsageOverviewView>(initialView)
  const state = useUsageOverviewState()
  const { overview, knownProviders, allProvidersKnown } = state

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) {
        return
      }
      if (isEditableEventTarget(event.target)) {
        return
      }
      if (document.querySelector('[role="menu"], [role="dialog"]')) {
        return
      }
      const key = event.key.toLowerCase()
      if (key === 't') {
        setActiveView('tokens')
      } else if (key === 'c') {
        setActiveView('cost')
      } else if (key === 'l') {
        setActiveView('limits')
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const statusLine =
    activeView === 'limits'
      ? t(
          'auto.components.stats.UsageOverviewPane.limitsSubtitle',
          'Live subscription rate-limit windows across connected accounts.'
        )
      : `${formatUpdatedAt(overview.lastUpdatedAt, t, intlLocale)}${
          overview.hasPartialCost
            ? ` ${t(
                'auto.components.stats.UsageOverviewPane.55c910f4f1',
                '- some model prices are unavailable'
              )}`
            : ''
        }`

  const handleRefresh = (): void => {
    if (activeView === 'limits') {
      void state.refreshLimits()
      return
    }
    state.refreshProviders()
  }

  return (
    <div className="space-y-4" data-testid="usage-overview-pane">
      <section className="@container rounded-lg border border-border/60 bg-card/30 p-4">
        <UsageOverviewToolbar
          view={activeView}
          onViewChange={setActiveView}
          scope={state.sharedScope}
          onScopeChange={state.setScopeAll}
          range={state.sharedRange}
          onRangeChange={state.setRangeAll}
          statusLine={statusLine}
          failures={activeView === 'limits' ? [] : state.failures}
          canRefresh={activeView === 'limits' ? true : state.canRefreshProviders}
          isRefreshing={activeView === 'limits' ? state.isLimitsRefreshing : state.isScanning}
          onRefresh={handleRefresh}
          showFilters={activeView !== 'limits' && overview.hasAnyEnabledProvider}
        />

        {activeView === 'limits' ? (
          <div className="mt-4">
            <UsageOverviewLimitsSection hostName={hostName} />
          </div>
        ) : allProvidersKnown && !overview.hasAnyEnabledProvider ? (
          <div className="mt-4 rounded-lg border border-dashed border-border/60 bg-card/30 px-4 py-5">
            <div className="max-w-xl space-y-3">
              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  {t('auto.components.stats.UsageOverviewPane.49405ccc8d', 'Start tracking tokens')}
                </h4>
                <p className="mt-1 text-sm text-muted-foreground">
                  {t(
                    'auto.components.stats.UsageOverviewPane.6c00c46815',
                    'Enable a provider to scan local agent logs and build the combined token ledger.'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  onClick={() => state.setProviderEnabled('claude', true)}
                  disabled={!knownProviders.claude}
                >
                  {t('auto.components.stats.UsageOverviewPane.0ea0cae435', 'Enable Claude')}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => state.setProviderEnabled('codex', true)}
                  disabled={!knownProviders.codex}
                >
                  {t('auto.components.stats.UsageOverviewPane.2f1ee2878b', 'Enable Codex')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => state.setProviderEnabled('opencode', true)}
                  disabled={!knownProviders.opencode}
                >
                  {t('auto.components.stats.UsageOverviewPane.2d13e57f72', 'Enable OpenCode')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => state.setProviderEnabled('muse', true)}
                  disabled={!knownProviders.muse}
                >
                  {t('auto.components.stats.UsageOverviewPane.enableMuse', 'Enable Muse')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => state.setProviderEnabled('antigravity', true)}
                  disabled={!knownProviders.antigravity}
                >
                  {t(
                    'auto.components.stats.UsageOverviewPane.enableAntigravity',
                    'Enable Antigravity'
                  )}
                </Button>
              </div>
            </div>
          </div>
        ) : overview.hasAnyEnabledProvider ? (
          activeView === 'cost' ? (
            <div className="mt-4">
              <UsageOverviewCostSection
                overview={overview}
                modelRows={state.modelRows}
                onSelectProvider={onSelectProvider}
              />
            </div>
          ) : (
            <div className="mt-4 space-y-4" data-testid="usage-overview-tokens-view">
              <div className="grid gap-3 @md:grid-cols-2 @4xl:grid-cols-4">
                <StatCard
                  label={t('auto.components.stats.UsageOverviewPane.3887b94ce5', 'Total tokens')}
                  value={formatUsageTokens(overview.totalTokens, intlLocale)}
                  icon={<Sparkles className="size-4" />}
                />
                <StatCard
                  label={t('auto.components.stats.UsageOverviewPane.0eaf937335', 'Est. cost')}
                  value={formatUsageCost(overview.estimatedCostUsd)}
                  icon={<Coins className="size-4" />}
                />
                <StatCard
                  label={t('auto.components.stats.UsageOverviewPane.327603fe8b', 'Active days')}
                  value={overview.activeDays.toLocaleString(intlLocale)}
                  icon={<CalendarDays className="size-4" />}
                />
                <StatCard
                  label={t('auto.components.stats.UsageOverviewPane.70f36452d4', 'Cache share')}
                  value={formatPercent(overview.cacheShare)}
                  icon={<DatabaseZap className="size-4" />}
                />
              </div>

              {!overview.hasAnyData && allProvidersKnown ? (
                <div className="rounded-lg border border-dashed border-border/60 bg-card/30 px-4 py-5 text-sm text-muted-foreground">
                  {t(
                    'auto.components.stats.UsageOverviewPane.noLocalUsageYetWithAntigravity',
                    'No local Claude, Codex, OpenCode, Muse, or Antigravity usage found yet. The overview will populate after the next agent session writes token logs.'
                  )}
                </div>
              ) : overview.hasAnyData ? (
                <>
                  <UsageOverviewProviderChart daily={overview.daily} />
                  <div className="grid gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
                    <DailyIntensityGrid days={state.recentDays} bestDay={overview.bestDay} />
                    <TokenMixBar overview={overview} />
                  </div>
                  <UsageOverviewModelTable
                    rows={state.modelRows}
                    defaultSort="tokens"
                    onSelectProvider={onSelectProvider}
                  />
                </>
              ) : null}
            </div>
          )
        ) : null}
      </section>

      {activeView !== 'limits' ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-foreground">
                {t('auto.components.stats.UsageOverviewPane.33f7b043d2', 'Providers')}
              </h4>
              <p className="text-xs text-muted-foreground">
                {allProvidersKnown
                  ? t(
                      'auto.components.stats.UsageOverviewPane.providersEnabledWithData',
                      '{{enabled}} enabled - {{withData}} with data',
                      {
                        enabled: overview.enabledProviderCount,
                        withData: overview.dataProviderCount
                      }
                    )
                  : '—'}
              </p>
            </div>
            <Badge variant="outline" className="gap-1">
              <Activity className="size-3" />
              {t('auto.components.stats.UsageOverviewPane.sessionCount', '{{formatted}} sessions', {
                count: overview.sessions,
                formatted: overview.sessions.toLocaleString(intlLocale),
                defaultValue_one: '{{formatted}} session'
              })}
            </Badge>
          </div>
          <div className="grid gap-3 xl:grid-cols-2">
            {overview.providers.map((provider) => (
              <ProviderUsageRow
                key={provider.id}
                provider={provider}
                totalTokens={overview.totalTokens}
                stateKnown={!!knownProviders[provider.id]}
                onEnable={() => state.setProviderEnabled(provider.id, true)}
                onToggleEnabled={(enabled) => state.setProviderEnabled(provider.id, enabled)}
                onSelectProvider={onSelectProvider}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  )
}
