import { useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { LiveTimerPill } from './components/LiveTimerPill'
import { HomeScreen } from './screens/HomeScreen'
import { PRJournalScreen } from './screens/PRJournalScreen'
import { SplitsScreen } from './screens/SplitsScreen'
import { StatsScreen } from './screens/StatsScreen'

export default function App() {
  const [tab, setTab] = useState('home')

  return (
    <div className="flex min-h-dvh flex-col bg-zinc-950 text-zinc-100">
      {tab !== 'home' && <LiveTimerPill onTap={() => setTab('home')} />}

      <main className="flex flex-1 flex-col overflow-y-auto">
        {tab === 'home' && <HomeScreen />}
        {tab === 'splits' && <SplitsScreen onStarted={() => setTab('home')} />}
        {tab === 'prs' && <PRJournalScreen />}
        {tab === 'stats' && <StatsScreen />}
      </main>

      <BottomNav activeTab={tab} onChange={setTab} />
    </div>
  )
}
