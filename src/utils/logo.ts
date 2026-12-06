export function logoGradient(name: string): { background: string; glow: string } {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash << 5) - hash + name.charCodeAt(i)
    hash |= 0
  }
  const hue = Math.abs(hash) % 360
  const hue2 = (hue + 46) % 360
  return {
    background: `linear-gradient(140deg, hsl(${hue} 82% 58%), hsl(${hue2} 72% 42%))`,
    glow: `hsla(${hue} 80% 55% / 0.35)`,
  }
}

export function initialsOf(name: string): string {
  const words = name.replace(/[^a-zA-Z0-9 ]/g, ' ').split(/\s+/).filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}
