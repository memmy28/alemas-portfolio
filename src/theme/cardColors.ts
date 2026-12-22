const cardColors = ['primary', 'accent1', 'accent2', 'secondary'] as const

export type CardColor = (typeof cardColors)[number]

export function pickCardColor(previous?: CardColor): CardColor {
  if (!previous) return 'primary'
  const options = cardColors.filter((color) => color !== previous)
  return options[Math.floor(Math.random() * options.length)]
}

export function pickCardColors(count: number) {
  const picked: CardColor[] = []
  while (picked.length < count) picked.push(pickCardColor(picked[picked.length - 1]))
  return picked
}
