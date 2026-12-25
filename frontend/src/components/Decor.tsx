import { cn } from '../lib/utils'

/*
 * Wedding decorations taken from the family's own invitation film:
 * the bougainvillea canopy with brass lanterns, hanging creepers, the
 * mango-leaf thoranam and the decorated elephants. They sit in the margins
 * of each screen and never over the text.
 */

/** Mango-leaf thoranam on a twisted gold string, repeating across the width. */
export function Thoranam({ className }: { className?: string }) {
  return (
    <div className={cn('pointer-events-none', className)} aria-hidden="true">
      <div className="absolute inset-x-0 top-0 h-[3px] rounded-full bg-[repeating-linear-gradient(90deg,#b8862b_0_6px,#f3d98e_6px_9px,#e07b12_9px_12px)] shadow-sm" />
      <div className="absolute inset-0 bg-[url(/media/deco-thoranam.webp)] bg-[length:auto_100%] bg-repeat-x" style={{ backgroundPosition: 'center top' }} />
    </div>
  )
}

/** Bougainvillea and banana-leaf canopy with hanging lanterns, for the top of a screen. */
export function Canopy({ className }: { className?: string }) {
  return <img src="/media/deco-canopy.webp" alt="" aria-hidden="true" className={cn('pointer-events-none w-full select-none', className)} />
}

/** Creepers with lanterns hanging down one side. */
export function Vine({ side, className }: { side: 'l' | 'r'; className?: string }) {
  return (
    <img
      src={side === 'l' ? '/media/deco-vine-left.webp' : '/media/deco-vine-right.webp'}
      alt=""
      aria-hidden="true"
      className={cn('animate-sway pointer-events-none h-auto select-none', side === 'l' ? 'origin-top-left' : 'origin-top-right', className)}
    />
  )
}

/** Decorated elephants beside a temple mandapam. */
export function Elephants({ className }: { className?: string }) {
  return <img src="/media/deco-elephants.webp" alt="" aria-hidden="true" loading="lazy" className={cn('pointer-events-none select-none', className)} />
}
