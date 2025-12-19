type GameStatusBannerProps = {
  text: string | null
}

export function GameStatusBanner({ text }: GameStatusBannerProps) {
  if (!text) {
    return null
  }

  return (
    <div className="mt-3 rounded bg-slate-800/80 px-3 py-2 text-sm text-amber-200">
      {text}
    </div>
  )
}

