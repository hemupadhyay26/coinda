import type { CSSProperties } from 'react';

export interface ToastMessage { id: number; text: string; undo?: () => void }

/**
 * A short message at the bottom, which fades away after `time` milliseconds. With Undo, a bamboo timer shows how long is left.
 * The box around it stays on the page while empty, so screen readers announce each new message.
 */
export function Toast({ message, time }: { message: ToastMessage | null; time: number }) {
  return (
    <div id="toast" role="status">
      {message && (
        <div key={message.id} className="toast px edge" style={{ '--time': `${time}ms` } as CSSProperties}>
          {message.undo && <span className="tile"><svg width="36" height="27" viewBox="0 0 12 9" shapeRendering="crispEdges" aria-hidden="true"><use href="#face" /></svg></span>}
          <span>{message.text}</span>
          {message.undo && <button className="px" onClick={message.undo}>Undo</button>}
          {message.undo && <i className="timer" aria-hidden="true" />}
        </div>
      )}
    </div>
  );
}
