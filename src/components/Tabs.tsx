import { Icon } from './Art';

export type Tab = 'box' | 'history' | 'settings';
const TABS: { id: Tab; name: string; icon: string }[] = [
  { id: 'box', name: 'Box', icon: 'M1 2h10v3H1zM2 6h3v2h2V6h3v5H2z' },
  { id: 'history', name: 'History', icon: 'M1 2h2v2H1zM4 2h7v2H4zM1 5h2v2H1zM4 5h7v2H4zM1 8h2v2H1zM4 8h7v2H4z' },
  { id: 'settings', name: 'Settings', icon: 'M1 3h5v1H1zM6 2h2v3H6zM8 3h3v1H8zM1 8h2v1H1zM3 7h2v3H3zM5 8h6v1H5z' },
];

export function Tabs({ current, onChange }: { current: Tab; onChange: (tab: Tab) => void }) {
  return (
    <nav id="tabs" className="glass" aria-label="Main">
      {TABS.map(({ id, name, icon }) => (
        <button key={id} aria-current={id === current ? 'page' : undefined} onClick={() => onChange(id)}>
          <Icon d={icon} width="24" height="24" viewBox="0 0 12 12" />{name}
        </button>
      ))}
    </nav>
  );
}
