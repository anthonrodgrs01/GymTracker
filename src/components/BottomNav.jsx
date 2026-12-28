import { ChartIcon, LayersIcon, TimerIcon, TrophyIcon } from './icons'

const TABS = [
  { key: 'home', label: 'Home', Icon: TimerIcon },
  { key: 'splits', label: 'Splits', Icon: LayersIcon },
  { key: 'prs', label: 'PR Journal', Icon: TrophyIcon },
  { key: 'stats', label: 'Stats', Icon: ChartIcon },
]

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      className="sticky bottom-0 z-40 border-t border-white/10 bg-zinc-950/95 backdrop-blur"
      style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
    >
      <div className="mx-auto flex max-w-md">
        {TABS.map(({ key, label, Icon }) => {
          const active = activeTab === key
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`flex flex-1 flex-col items-center gap-1 py-3 text-xs font-medium transition-colors ${
                active ? 'text-lime-400' : 'text-zinc-500 active:text-zinc-300'
              }`}
            >
              <Icon active={active} />
              {label}
            </button>
          )
        })}
      </div>
    </nav>
  )
}
