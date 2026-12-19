import type { ImgHTMLAttributes } from 'react'
type Props = ImgHTMLAttributes<HTMLImageElement> & { fill?: boolean }
export function Image({ fill, style, alt = '', ...props }: Props) {
  return <img {...props} alt={alt} style={fill ? { position: 'absolute', inset: 0, width: '100%', height: '100%', ...style } : style} />
}
