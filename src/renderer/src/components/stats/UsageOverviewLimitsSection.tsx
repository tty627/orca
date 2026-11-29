import { useEffect } from 'react'
import { ExternalLink, Gauge, Info } from 'lucide-react'
import { AgentIcon } from '@/components/agent/icons/AgentIcon'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '../../store'
import { normalizeUsagePercentageDisplay } from '../../../../shared/agent-usage/display/usage-percentage-display'
import { getUsageWindowSections } from '../../../../shared/agent-usage/display/usage-provider-windows'
import type {
  ProviderRateLimits,
  RateLimitState
} from '../../../../shared/agent-usage/rate-limits/rate-limit-types'
import { ProviderPanel } from '../status-bar/usage/provider-usage-panel'
import { Button } from '../ui/button'

function collectVisibleLimitProviders(rateLimits: RateLimitState): ProviderRateLimits[] {
  const candidates: (ProviderRateLimits | null)[] = [
    rateLimits.claude,
    rateLimits.codex,
    rateLimits.opencodeGo,
    rateLimits.kimi,
    rateLimits.minimax,
    rateLimits.grok,
    rateLimits.cursor,
    rateLimits.zcode,
    rateLimits.muse
  ]
  return candidates.filter((provider): provider is ProviderRateLimits => {
    if (!provider) {
      return false
    }
    if (provider.status === 'ok' || provider.status === 'fetching' || provider.status === 'error') {
      return true
    }
    return getUsageWindowSections(provider).length > 0 || Boolean(provider.extraUsage)
  })
}

type UsageOverviewLimitsSectionProps = {
  hostName?: string | null
}

export function UsageOverviewLimitsSection({
  hostName = null
}: UsageOverviewLimitsSectionProps): React.JSX.Element {
  const t = useTranslate()
  const rateLimits = useAppStore((state) => state.rateLimits)
  const fetchRateLimits = useAppStore((state) => state.fetchRateLimits)
  const usagePercentageDisplay = normalizeUsagePercentageDisplay(
    useAppStore((state) => state.usagePercentageDisplay)
  )
  const openSettingsTarget = useAppStore((state) => state.openSettingsTarget)
  const openSettingsPage = useAppStore((state) => state.openSettingsPage)

  const providers = collectVisibleLimitProviders(rateLimits)

  useEffect(() => {
    if (providers.length === 0) {
      void fetchRateLimits()
    }
  }, [fetchRateLimits, providers.length])

  const handleManageAccounts = (): void => {
    openSettingsTarget({ pane: 'accounts', repoId: null })
    openSettingsPage()
  }

  return (
    <div className="space-y-4" data-testid="usage-overview-limits-view">
      {hostName ? (
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Info className="size-3.5 shrink-0" />
          {t(
            'auto.components.stats.UsageOverviewLimitsSection.remoteHostNote',
            'Subscription rate limits reflect the active account meters for this desktop session.'
          )}
        </p>
      ) : null}

      {providers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/60 bg-card/30 px-4 py-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <Gauge className="size-4 text-muted-foreground" />
                <span>
                  {t(
                    'auto.components.stats.UsageOverviewLimitsSection.emptyTitle',
                    'No active subscription quota meters'
                  )}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t(
                  'auto.components.stats.UsageOverviewLimitsSection.emptyDescription',
                  'Connect an agent account in Settings to track live 5-hour, weekly, or monthly rate limits here.'
                )}
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={handleManageAccounts}>
              {t(
                'auto.components.stats.UsageOverviewLimitsSection.manageAccounts',
                'Manage accounts'
              )}
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid gap-3 xl:grid-cols-2">
          {providers.map((provider) => (
            <div
              key={provider.provider}
              className="rounded-lg border border-border/60 bg-card/40 p-4"
            >
              <ProviderPanel p={provider} usagePercentageDisplay={usagePercentageDisplay} />
            </div>
          ))}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-lg border border-border/60 bg-card/30 p-3.5 text-xs">
        <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-border/60 bg-background/60">
          <AgentIcon agent="antigravity" size={14} />
        </span>
        <div className="min-w-0 space-y-1">
          <div className="font-medium text-foreground">
            {t(
              'auto.components.stats.UsageOverviewLimitsSection.antigravityQuotaTitle',
              'Antigravity subscription quotas'
            )}
          </div>
          <p className="text-muted-foreground">
            {t(
              'auto.components.stats.UsageOverviewLimitsSection.antigravityQuotaNote',
              'Antigravity token and model history is scanned passively from local stores in the Tokens and Cost views without running agy in the background. To inspect live Google subscription quota windows, run /usage directly inside Antigravity.'
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
