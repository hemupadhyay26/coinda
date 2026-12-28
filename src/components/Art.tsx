import type { SVGProps } from 'react';

interface Props extends SVGProps<SVGSVGElement> { art: string }

/** Pixel artwork made by tools/art.py. It is our own fixed drawing code, never text from a person. */
export function Art({ art, ...props }: Props) {
  return <svg shapeRendering="crispEdges" {...props} dangerouslySetInnerHTML={{ __html: art }} />;
}

/** A one-colour icon that follows the text colour. */
export function Icon({ d, ...props }: SVGProps<SVGSVGElement> & { d: string }) {
  return <svg shapeRendering="crispEdges" aria-hidden="true" {...props}><path fill="currentColor" d={d} /></svg>;
}
