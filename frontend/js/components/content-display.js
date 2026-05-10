import { state, getCurrentVariant } from '../state.js';
import { PLATFORM_COLORS } from '../utils/constants.js';
import { formatCharCount, escapeHtml } from '../utils/helpers.js';

export function renderContentDisplay() {
  const container = document.getElementById('content-display-container');
  const metaContainer = document.getElementById('result-meta');
  if (!container) return;

  const variant = getCurrentVariant();
  if (!variant) {
    container.innerHTML = '';
    return;
  }

  // Update metadata
  if (metaContainer) {
    const platformName = state.config?.platforms?.find(p => p.id === variant.metadata?.platform)?.name || variant.metadata?.platform || '';
    const platformColor = PLATFORM_COLORS[variant.metadata?.platform] || '#666';
    metaContainer.innerHTML = `
      <span class="platform-badge" style="background: ${platformColor}">${platformName}</span>
      <span class="char-count-badge">${formatCharCount(variant.char_count)}</span>
    `;
  }

  // Title hint
  const titleHtml = variant.title_hint
    ? `<div class="title-hint-badge">📌 ${escapeHtml(variant.title_hint)}</div>`
    : '';

  container.innerHTML = `
    ${titleHtml}
    <div class="content-display">${escapeHtml(variant.content)}</div>
  `;
}
