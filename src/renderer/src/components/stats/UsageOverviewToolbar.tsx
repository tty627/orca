import { RefreshCw } from 'lucide-react'
import { useTranslate } from '@/i18n/use-translate'
import { Button } from '../ui/button'
import { ShortcutKeyCombo } from '../ui/ShortcutKeyCombo'
import { Tabs, TabsList, TabsTrigger } from '../ui/tabs'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import type {
  UsageOverviewRange,
  UsageOverviewScope,
  UsageOverviewView
} from './usage-overview-model-breakdown'

const RANGE_VALUES: readonly UsageOverviewRange[] = ['7d', '30d', '90d', 'all']

function isUsageOverviewView(value: string): value is UsageOverviewView {
  return value === 'tokens' || value === 'cost' || value === 'limits'
}

function isUsageOverviewScope(value: string): value is UsageOverviewScope {
  return value === 'orca' || value === 'all'
}

function isUsageOverviewRange(value: string): value is UsageOverviewRange {
  return value === '7d' || value === '30d' || value === '90d' || value === 'all'
}

type UsageOverviewToolbarProps = {
  view: UsageOverviewView
  onViewChange: (view: UsageOverviewView) => void
  scope: UsageOverviewScope
  onScopeChange: (scope: UsageOverviewScope) => void
  range: UsageOverviewRange
  onRangeChange: (range: UsageOverviewRange) => void
  statusLine: string
  failures: readonly [message: string, names: string[]][]
  canRefresh: boolean
  isRefreshing: boolean
  onRefresh: () => void
  showFilters: boolean
}

export function UsageOverviewToolbar({
  view,
  onViewChange,
  scope,
  onScopeChange,
  range,
  onRangeChange,
  statusLine,
  failures,
  canRefresh,
  isRefreshing,
  onRefresh,
  showFilters
}: UsageOverviewToolbarProps): React.JSX.Element {
  const t = useTranslate()

  const rangeLabels: Record<UsageOverviewRange, string> = {
    '7d': t('auto.components.stats.UsageOverviewToolbar.range7d', '7d'),
    '30d': t('auto.components.stats.UsageOverviewToolbar.range30d', '30d'),
    '90d': t('auto.components.stats.UsageOverviewToolbar.range90d', '90d'),
    all: t('auto.components.stats.UsageOverviewToolbar.rangeAll', 'All')
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">
            {t('auto.components.stats.UsageOverviewPane.c760c481c5', 'Usage Overview')}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">{statusLine}</p>
          {failures.map(([message, names]) => (
            <p key={message} role="alert" className="mt-1 text-xs text-destructive">
              {names.join(', ')}: {message}
            </p>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Tabs
            value={view}
            onValueChange={(next) => {
              if (isUsageOverviewView(next)) {
                onViewChange(next)
              }
            }}
          >
            <TabsList
              size="segmented"
              aria-label={t(
                'auto.components.stats.UsageOverviewToolbar.viewAria',
                'Usage overview view'
              )}
            >
              <TabsTrigger value="tokens" data-testid="usage-overview-tab-tokens">
                {t('auto.components.stats.UsageOverviewToolbar.tabTokens', 'Tokens')}
                <ShortcutKeyCombo keys={['T']} size="compact" className="hidden sm:inline-flex" />
              </TabsTrigger>
              <TabsTrigger value="cost" data-testid="usage-overview-tab-cost">
                {t('auto.components.stats.UsageOverviewToolbar.tabCost', 'Cost')}
                <ShortcutKeyCombo keys={['C']} size="compact" className="hidden sm:inline-flex" />
              </TabsTrigger>
              <TabsTrigger value="limits" data-testid="usage-overview-tab-limits">
                {t('auto.components.stats.UsageOverviewToolbar.tabLimits', 'Limits')}
                <ShortcutKeyCombo keys={['L']} size="compact" className="hidden sm:inline-flex" />
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={onRefresh}
                disabled={!canRefresh || isRefreshing}
                aria-label={t(
                  'auto.components.stats.UsageOverviewPane.e06d1baf5c',
                  'Refresh usage overview'
                )}
              >
                <RefreshCw className={`size-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t('auto.components.stats.UsageOverviewPane.ca6bc5fded', 'Refresh')}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>

      {showFilters ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-3">
          <Tabs
            value={scope}
            onValueChange={(next) => {
              if (isUsageOverviewScope(next)) {
                onScopeChange(next)
              }
            }}
          >
            <TabsList
              size="segmented"
              aria-label={t('auto.components.stats.OpenCodeUsagePane.40d283c837', 'Scope')}
            >
              <TabsTrigger value="orca" data-testid="usage-overview-scope-orca">
                {t('auto.components.stats.UsageOverviewToolbar.scopeOrca', 'Orca worktrees')}
              </TabsTrigger>
              <TabsTrigger value="all" data-testid="usage-overview-scope-all">
                {t('auto.components.stats.UsageOverviewToolbar.scopeAll', 'All local')}
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Tabs
            value={range}
            onValueChange={(next) => {
              if (isUsageOverviewRange(next)) {
                onRangeChange(next)
              }
            }}
          >
            <TabsList
              size="segmented"
              aria-label={t('auto.components.stats.OpenCodeUsagePane.b5ed5c9fd0', 'Range')}
            >
              {RANGE_VALUES.map((value) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  data-testid={`usage-overview-range-${value}`}
                >
                  {rangeLabels[value]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>
      ) : null}
    </div>
  )
}
