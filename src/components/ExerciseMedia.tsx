import { hasImage, imageUrl } from '../data'
import { IconDumbbell } from './Icons'

interface Props {
  id: string
  alt: string
  className?: string
  animate?: boolean
}

export function ExerciseMedia({ id, alt, className = '', animate = true }: Props) {
  if (!hasImage(id)) {
    return (
      <div className={`media media-empty ${className}`} role="img" aria-label={alt}>
        <IconDumbbell width={34} height={34} />
      </div>
    )
  }
  return (
    <div className={`media ${animate ? 'media-animate' : ''} ${className}`}>
      <img src={imageUrl(id, 0)} alt={alt} loading="lazy" decoding="async" />
      <img className="media-second" src={imageUrl(id, 1)} alt="" aria-hidden="true" loading="lazy" decoding="async" />
    </div>
  )
}
