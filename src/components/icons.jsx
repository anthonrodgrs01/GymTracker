export function TimerIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <circle
        cx="12"
        cy="13"
        r="8"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        opacity={active ? 1 : 0.7}
      />
      <path d="M12 9v4l2.5 2" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
      <path d="M10 2h4" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  )
}

export function TrophyIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <path
        d="M7 4h10v4a5 5 0 0 1-10 0V4Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        opacity={active ? 1 : 0.7}
      />
      <path d="M7 5H4v1a4 4 0 0 0 3.5 4" stroke="currentColor" strokeWidth={1.6} />
      <path d="M17 5h3v1a4 4 0 0 1-3.5 4" stroke="currentColor" strokeWidth={1.6} />
      <path d="M12 13v3M9 20h6M9.5 20c0-1.8.9-3 2.5-3s2.5 1.2 2.5 3" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" />
    </svg>
  )
}

export function ChartIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <path
        d="M4 20V10M11 20V4M18 20v-7"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinecap="round"
        opacity={active ? 1 : 0.7}
      />
    </svg>
  )
}

export function LayersIcon({ active }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
      <path
        d="m12 3 8 4.5-8 4.5-8-4.5 8-4.5Z"
        stroke="currentColor"
        strokeWidth={active ? 2.2 : 1.8}
        strokeLinejoin="round"
        opacity={active ? 1 : 0.7}
      />
      <path d="m4 12 8 4.5 8-4.5M4 16.5 12 21l8-4.5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ChevronDown({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function TrashIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path
        d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m-8 0 1 13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-13"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
