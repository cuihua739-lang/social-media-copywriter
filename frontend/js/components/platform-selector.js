import { state } from '../state.js';
import { PLATFORM_COLORS, PLATFORM_ICONS } from '../utils/constants.js';
import { $ } from '../utils/helpers.js';

export function renderPlatformSelector() {
  const container = $('platform-selector-container');
  if (!container || !state.config) return;

  const platforms = state.config.platforms;

  container.innerHTML = platforms.map(p => {
    const selected = state.platform === p.id;
    const color = PLATFORM_COLORS[p.id] || '#888';
    const icon = PLATFORM_ICONS[p.id] || '📝';
    return `
      <div class="platform-card ${selected ? 'selected' : ''}"
           data-platform="${p.id}"
           style="--card-color: ${color}">
        <span class="platform-icon">${icon}</span>
        <span class="platform-name">${p.name}</span>
        <span class="platform-chars">${p.char_min}-${p.char_max}字</span>
      </div>
    `;
  }).join('');

  container.querySelectorAll('.platform-card').forEach(card => {
    card.addEventListener('click', () => {
      state.platform = card.dataset.platform;
    });
  });

  // Re-render when platform changes
  state.subscribe('platform', () => {
    container.querySelectorAll('.platform-card').forEach(card => {
      card.classList.toggle('selected', card.dataset.platform === state.platform);
    });
  });
}
