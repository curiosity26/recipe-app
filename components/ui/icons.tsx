import { FC, SVGProps } from 'react'

const icon = (path: string): FC<SVGProps<SVGSVGElement>> => {
  const Icon: FC<SVGProps<SVGSVGElement>> = (props) => (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      aria-hidden="true"
      {...props}
    >
      <path d={path} />
    </svg>
  )

  return Icon
}

export const ChevronDown = icon('M6 9l6 6 6-6')
export const Close = icon('M6 6l12 12M18 6L6 18')
export const Menu = icon('M3 6h18M3 12h18M3 18h18')
export const Plus = icon('M12 5v14M5 12h14')
export const Search = icon(
  'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14.5 14.5L20 20',
)
export const Grip = icon('M4 9h16M4 15h16')
