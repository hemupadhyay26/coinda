/** A pixel coin tower. metal is 100 for silver, 200 for copper, 500 for gold. */
export function Tower({ coins, metal, className }: { coins: number; metal: number; className: string }) {
  const lean = (k: number) => (k % 2 ? 'lean' : undefined);
  return (
    <span className={`${className} c${metal}`}>
      {Array.from({ length: coins }, (_, k) => (
        <svg key={k} width="28" height="6" viewBox="0 0 14 3" shapeRendering="crispEdges" className={lean(k)} aria-hidden="true"><use href="#coin" /></svg>
      ))}
      <svg width="28" height="8" viewBox="0 0 14 4" shapeRendering="crispEdges" className={lean(coins - 1)} aria-hidden="true"><use href="#cointop" /></svg>
    </span>
  );
}
