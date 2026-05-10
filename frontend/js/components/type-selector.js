import { state } from '../state.js';
import { TYPE_ICONS } from '../utils/constants.js';
import { $ } from '../utils/helpers.js';

export function renderTypeSelector() {
  const container = $('type-selector-container');
  if (!container || !state.config) return;

  const types = state.config.content_types;

  container.innerHTML = types.map(t => {
    const selected = state.contentType === t.id;
    const icon = TYPE_ICONS[t.id] || '📝';
    return `
      <span class="type-chip ${selected ? 'selected' : ''}"
            data-type="${t.id}"
            title="${t.description}">
        ${icon} ${t.name}
      </span>
    `;
  }).join('');

  container.querySelectorAll('.type-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      state.contentType = chip.dataset.type;
    });
  });

  state.subscribe('contentType', () => {
    container.querySelectorAll('.type-chip').forEach(chip => {
      chip.classList.toggle('selected', chip.dataset.type === state.contentType);
    });
  });
}
