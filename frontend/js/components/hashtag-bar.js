import { state, getCurrentVariant } from '../state.js';
import { copyToClipboard, showToast } from '../utils/helpers.js';

export function renderHashtagBar() {
  const container = document.getElementById('hashtag-bar-container');
  if (!container) return;

  const variant = getCurrentVariant();
  if (!variant || !variant.hashtags?.length) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div class="hashtag-bar">
      ${variant.hashtags.map(tag => `
        <span class="hashtag-chip" data-tag="${tag}">${tag}</span>
      `).join('')}
      <button class="copy-all-tags" id="copy-all-tags">📋 复制全部标签</button>
    </div>
  `;

  // Single tag copy
  container.querySelectorAll('.hashtag-chip').forEach(chip => {
    chip.addEventListener('click', async () => {
      const tag = chip.dataset.tag;
      const ok = await copyToClipboard(tag);
      if (ok) showToast(`已复制: ${tag}`, 'success');
    });
  });

  // Copy all tags
  const copyAllBtn = document.getElementById('copy-all-tags');
  if (copyAllBtn) {
    copyAllBtn.addEventListener('click', async () => {
      const allTags = variant.hashtags.join(' ');
      const ok = await copyToClipboard(allTags);
      if (ok) showToast('已复制全部标签到剪贴板', 'success');
    });
  }
}
