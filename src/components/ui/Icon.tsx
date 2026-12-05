import logo from '../../assets/icons/logo.svg'

/** Stroke paths copied from the Figma Icons page. Strokes use currentColor so any parent can recolor them. */
const ICONS = {
  plus: { size: 16, width: 1.33333, paths: ['M3.33333 8H12.6667', 'M8 3.33333V12.6667'] },
  upload: {
    size: 24,
    width: 2,
    paths: [
      'M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15',
      'M17 8L12 3L7 8',
      'M12 3V15',
    ],
  },
  close: { size: 12, width: 1.71428, paths: ['M11.1428 0.857142L0.857142 11.1428', 'M0.857142 0.857142L11.1428 11.1428'] },
  chevron: { size: 16, width: 1.5, paths: ['M4 6L8 10L12 6'] },
} as const

export type IconName = keyof typeof ICONS | 'logo'

interface Props {
  name: IconName
  size?: number
  className?: string
}

export default function Icon({ name, size, className }: Props) {
  if (name === 'logo') {
    const s = size ?? 20
    return <img src={logo} alt="" width={s} height={s} className={className} />
  }
  const icon = ICONS[name]
  const s = size ?? icon.size
  return (
    <svg
      aria-hidden="true"
      width={s}
      height={s}
      viewBox={`0 0 ${icon.size} ${icon.size}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={icon.width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={{ flexShrink: 0 }}
    >
      {icon.paths.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  )
}
