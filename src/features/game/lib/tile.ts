export function getTileClass(value: number | null): string {
  if (value === null) {
    return 'bg-slate-800/60 text-transparent'
  }
  if (value === 2) {
    return 'bg-amber-100 text-slate-800'
  }
  if (value === 4) {
    return 'bg-amber-200 text-slate-800'
  }
  if (value === 8) {
    return 'bg-amber-400 text-slate-900'
  }
  if (value === 16) {
    return 'bg-orange-400 text-slate-900'
  }
  if (value === 32) {
    return 'bg-orange-500 text-slate-900'
  }
  if (value === 64) {
    return 'bg-orange-600 text-slate-50'
  }
  if (value === 128) {
    return 'bg-yellow-400 text-slate-900 text-2xl'
  }
  if (value === 256) {
    return 'bg-yellow-500 text-slate-900 text-2xl'
  }
  if (value === 512) {
    return 'bg-yellow-600 text-slate-50 text-2xl'
  }
  if (value === 1024) {
    return 'bg-lime-500 text-slate-900 text-2xl'
  }
  if (value === 2048) {
    return 'bg-emerald-500 text-slate-900 text-2xl'
  }
  return 'bg-emerald-600 text-slate-50 text-2xl'
}

