import { useState } from 'react'
import { useAppData } from '../hooks/AppDataContext'
import { useUndoToast } from '../hooks/UndoToastContext'
import { ABS_ONBOARDING_COPY, CORE_ADD_ONS, GOALS, GOAL_PLANS } from '../lib/plans'

export function ProfileSection() {
  const { profile, saveProfile, splits, addSplit } = useAppData()
  const { showToast } = useUndoToast()
  const [editing, setEditing] = useState(false)

  const goalPlan = profile?.goal ? GOAL_PLANS[profile.goal] : null
  const splitOptions = goalPlan?.splits ?? []
  const selectedSplit =
    splitOptions.find((s) => s.id === profile?.splitId) ?? splitOptions[0] ?? null

  const coreChoice = profile?.coreAddOn ?? 'none'
  const selectedCore = CORE_ADD_ONS.find((c) => c.id === coreChoice) ?? null

  function handleAddToSplits(day) {
    const exists = splits.some((s) => s.tag === day.tag)
    if (exists) return
    addSplit({ name: day.label, tag: day.tag, exerciseNames: day.exerciseNames })
    showToast(`Added "${day.label}" to your Splits`)
  }

  function selectSplit(splitId) {
    saveProfile({ splitId })
  }

  function selectCore(coreId) {
    saveProfile({ coreAddOn: coreId })
  }

  return (
    <div className="space-y-3 rounded-2xl bg-zinc-900 p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-zinc-500">Profile</p>
        {profile && !editing && (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-xs font-semibold text-lime-400"
          >
            Edit
          </button>
        )}
      </div>

      {!profile && !editing && (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="w-full rounded-lg bg-lime-500 py-3 text-sm font-semibold text-zinc-950 active:bg-lime-400"
        >
          + Set Up Profile
        </button>
      )}

      {profile && !editing && (
        <div className="space-y-1 text-sm">
          <p className="text-zinc-100">{profile.name || 'Unnamed'}</p>
          {profile.email && <p className="text-zinc-500">{profile.email}</p>}
          <p className="text-zinc-500">
            {profile.weight ? `${profile.weight}kg` : '—'} · {profile.age ? `${profile.age}y` : '—'} ·{' '}
            {GOALS.find((g) => g.key === profile.goal)?.label ?? 'No goal set'}
          </p>
        </div>
      )}

      {editing && (
        <ProfileForm
          initial={profile}
          onCancel={() => setEditing(false)}
          onSave={(data) => {
            saveProfile(data)
            setEditing(false)
          }}
        />
      )}

      {goalPlan && !editing && (
        <div className="space-y-3 border-t border-white/5 pt-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Suggested Plan</p>
            <p className="text-xs text-zinc-500">{goalPlan.nutrition}</p>
          </div>

          {splitOptions.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {splitOptions.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSplit(s.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    selectedSplit?.id === s.id ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          )}

          {selectedSplit && (
            <PlanDaysList split={selectedSplit} splits={splits} onAdd={handleAddToSplits} />
          )}
        </div>
      )}

      {!editing && (
        <div className="space-y-3 border-t border-white/5 pt-3">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-wide text-zinc-500">Abs / Core Add-On</p>
            <p className="text-xs text-zinc-500">{ABS_ONBOARDING_COPY}</p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => selectCore('none')}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                coreChoice === 'none' ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              None
            </button>
            {CORE_ADD_ONS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => selectCore(c.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                  coreChoice === c.id ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>

          {selectedCore && (
            <PlanDaysList split={selectedCore} splits={splits} onAdd={handleAddToSplits} />
          )}
        </div>
      )}
    </div>
  )
}

function PlanDaysList({ split, splits, onAdd }) {
  return (
    <div className="space-y-2">
      {split.summary && <p className="text-xs text-zinc-500">{split.summary}</p>}
      {split.gated && (
        <p className="text-xs text-amber-400">{split.gateNote}</p>
      )}
      <ul className="space-y-1.5">
        {split.schedule.map((day) => {
          const isRest = day.tag == null
          const inSplits = !isRest && splits.some((s) => s.tag === day.tag)
          return (
            <li
              key={day.day}
              className="flex items-center justify-between gap-2 rounded-lg bg-zinc-800/60 px-3 py-2"
            >
              <div>
                <p className="text-sm font-medium text-zinc-100">
                  {day.day} · {day.label}
                </p>
                {day.exerciseNames.length > 0 && (
                  <p className="text-xs text-zinc-500">{day.exerciseNames.join(' · ')}</p>
                )}
              </div>
              {!isRest && (
                <button
                  type="button"
                  onClick={() => onAdd(day)}
                  disabled={inSplits}
                  className="shrink-0 rounded-full bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 disabled:opacity-40"
                >
                  {inSplits ? '✓ In Splits' : '+ Add to Splits'}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function ProfileForm({ initial, onCancel, onSave }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [email, setEmail] = useState(initial?.email ?? '')
  const [weight, setWeight] = useState(initial?.weight ?? '')
  const [age, setAge] = useState(initial?.age ?? '')
  const [goal, setGoal] = useState(initial?.goal ?? GOALS[0].key)

  function handleSubmit(e) {
    e.preventDefault()
    const goalChanged = goal !== initial?.goal
    onSave({
      name: name.trim(),
      email: email.trim(),
      weight: weight === '' ? null : Number(weight),
      age: age === '' ? null : Number(age),
      goal,
      // Reset to the new goal's first split whenever the goal itself changes.
      splitId: goalChanged ? GOAL_PLANS[goal].splits[0].id : initial?.splitId,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <label className="flex flex-col gap-1 text-xs text-zinc-400">
        Name
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        />
      </label>

      <label className="flex flex-col gap-1 text-xs text-zinc-400">
        Email
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
        />
      </label>

      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Weight (kg)
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.5"
            placeholder="0"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-zinc-400">
          Age
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            placeholder="0"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            className="rounded-lg bg-zinc-800 px-3 py-3 text-base text-zinc-100"
          />
        </label>
      </div>

      <div className="space-y-1">
        <span className="text-xs text-zinc-400">Goal</span>
        <div className="flex gap-2">
          {GOALS.map((g) => (
            <button
              key={g.key}
              type="button"
              onClick={() => setGoal(g.key)}
              className={`flex-1 rounded-lg py-2.5 text-xs font-semibold ${
                goal === g.key ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 rounded-lg bg-zinc-800 py-3 text-sm font-medium text-zinc-300 active:bg-zinc-700"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="flex-1 rounded-lg bg-lime-500 py-3 text-sm font-semibold text-zinc-950 active:bg-lime-400"
        >
          Save Profile
        </button>
      </div>
    </form>
  )
}
