export function TagPills({ tags, selected, onToggle }) {
  if (tags.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((tag) => {
        const active = selected.includes(tag)
        return (
          <button
            key={tag}
            type="button"
            onClick={() => onToggle(tag)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              active ? 'bg-lime-500 text-zinc-950' : 'bg-zinc-800 text-zinc-300'
            }`}
          >
            {tag}
          </button>
        )
      })}
    </div>
  )
}
