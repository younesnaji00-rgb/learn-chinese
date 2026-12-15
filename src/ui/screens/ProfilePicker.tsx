// "Who's learning?" — shown on start when more than one person uses this device.
import type { Profile } from '../../core/store';

export function ProfilePicker({ profiles, onPick }: { profiles: Profile[]; onPick: (id: string) => void }) {
  return (
    <div class="picker">
      <div class="stack gap-5" style={{ alignItems: 'center' }}>
        <span class="han brand-lg" aria-hidden="true">汉</span>
        <h1>Who's learning?</h1>
        <div class="picker-list">
          {profiles.map((p) => (
            <button class="picker-item" onClick={() => onPick(p.id)}>
              <span class="avatar" aria-hidden="true">{initial(p.name)}</span>
              <span>{p.name}</span>
            </button>
          ))}
        </div>
        <p class="small faint">Each person's progress is kept separately.</p>
      </div>
    </div>
  );
}

export const initial = (name: string) => [...name.trim()][0]?.toUpperCase() ?? '?';
