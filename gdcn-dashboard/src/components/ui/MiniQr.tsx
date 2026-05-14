import { useMemo } from 'react'
import { cn } from '../../lib/cn'

export function MiniQr({ seed, className }: { seed: string; className?: string }) {
  const cells = useMemo(() => {
    let h = 2166136261
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619)
    const out: boolean[] = []
    for (let i = 0; i < 49; i++) {
      h = (h * 1664525 + 1013904223) >>> 0
      out.push((h & 1) === 1)
    }
    return out
  }, [seed])

  return (
    <div
      className={cn(
        'inline-grid w-[52px] grid-cols-7 gap-px rounded border border-gdcn-border bg-gdcn-border p-px',
        className,
      )}
    >
      {cells.map((on, i) => (
        <div key={i} className={cn('h-1.5 w-1.5', on ? 'bg-neutral-900' : 'bg-white')} />
      ))}
    </div>
  )
}
