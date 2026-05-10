import { state } from '../state.js';
import { $ } from '../utils/helpers.js';

const STYLE_COLORS = {
  professional: { bg: '#EEF2FF', text: '#2563EB' },
  humorous: { bg: '#FFFBEB', text: '#D97706' },
  warm: { bg: '#FDF2F8', text: '#DB2777' },
  sharp: { bg: '#FEF2F2', text: '#DC2626' },
  literary: { bg: '#F5F3FF', text: '#7C3AED' },
  passionate: { bg: '#FFF7ED', text: '#EA580C' },
  hardcore: { bg: '#ECFDF5', text: '#059669' },
};

export function renderStyleSelector() {
  const container = $('style-selector-container');
  if (!container || !state.config) return;

  const styles = state.config.styles;

  container.innerHTML = styles.map(s => {
    const selected = state.style === s.id;
    const colors = STYLE_COLORS[s.id] || { bg: '#F3F4F6', text: '#374151' };
    return `
      <span class="style-tag ${selected ? 'selected' : ''}"
            data-style="${s.id}"
            style="background: ${selected ? s.color : colors.bg}; color: ${selected ? 'white' : colors.text}">
        ${s.name}
      </span>
    `;
  }).join('');

  container.querySelectorAll('.style-tag').forEach(tag => {
    tag.addEventListener('click', () => {
      state.style = tag.dataset.style;
    });
  });

  state.subscribe('style', () => {
    container.querySelectorAll('.style-tag').forEach(tag => {
      const s = styles.find(s => s.id === tag.dataset.style);
      const colors = STYLE_COLORS[tag.dataset.style] || { bg: '#F3F4F6', text: '#374151' };
      const isSelected = tag.dataset.style === state.style;
      tag.classList.toggle('selected', isSelected);
      tag.style.background = isSelected ? (s?.color || '#666') : colors.bg;
      tag.style.color = isSelected ? 'white' : colors.text;
    });
  });
}
