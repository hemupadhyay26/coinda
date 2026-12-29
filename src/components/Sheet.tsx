import { useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { ART } from '../art';
import { Art } from './Art';

export interface SheetContent {
  title: string;
  body: ReactNode;
  yes: string;
  onYes?: () => void;
  /** The way out. null leaves only the yes button, for plain information. */
  no?: string | null;
  /** A serious face, and the safe button comes first. */
  careful?: boolean;
}

/** Coinda's own pop-up: the panda looks over the top. */
export function Sheet({ content, onClose }: { content: SheetContent | null; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (content && !dialog.current?.open) dialog.current?.showModal();
    if (!content && dialog.current?.open) dialog.current.close();
  }, [content]);

  // Tapping outside the card closes it.
  function onBackdrop(e: MouseEvent) {
    const r = pop.current?.getBoundingClientRect();
    if (r && e.target === dialog.current && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) dialog.current?.close();
  }

  const { title, body, yes, onYes, no = 'Cancel', careful = false } = content ?? { title: '', body: null, yes: '' };
  const go = <button key="go" className={careful ? 'btn quiet px' : 'btn main px'} onClick={() => { dialog.current?.close(); onYes?.(); }}>{yes}</button>;
  const stay = no !== null && <button key="stay" className={careful ? 'btn go px' : 'btn quiet px'} onClick={() => dialog.current?.close()}>{no}</button>;
  return (
    // "close" arrives late: by then the next pop-up may already be open, and must stay.
    <dialog id="sheet" ref={dialog} role={careful ? 'alertdialog' : 'dialog'} aria-labelledby="sheet-title" onClick={onBackdrop} onClose={() => { if (!dialog.current?.open) onClose(); }}>
      {content && (
        <>
          <div className="peek" aria-hidden="true"><Art art={careful ? ART.serious : ART.happy} width="128" height="128" viewBox="0 0 32 32" aria-hidden="true" /></div>
          <Art art={ART.paws} width="128" height="20" viewBox="0 0 32 5" className="paws" aria-hidden="true" />
          <div ref={pop} className={`pop glass thick${careful ? ' ask' : ''}`}>
            <h2 id="sheet-title">{title}</h2>
            {body}
            {careful ? [stay, go] : [go, stay]}
          </div>
        </>
      )}
    </dialog>
  );
}
