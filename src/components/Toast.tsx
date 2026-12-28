export interface ToastMessage { text: string; undo?: () => void }

/** A short message at the bottom. It stays on the page while empty, so screen readers announce each new one. */
export function Toast({ message }: { message: ToastMessage | null }) {
  return (
    <div id="toast" className="glass thick" role="status" hidden={!message}>
      {message && <span>{message.text}</span>}
      {message?.undo && <button onClick={message.undo}>Undo</button>}
    </div>
  );
}
