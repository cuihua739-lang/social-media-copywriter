import { state, getCurrentVariant, getGeneratePayload } from '../state.js';
import { generateContent } from '../api.js';
import { copyToClipboard, showToast } from '../utils/helpers.js';

export function renderActionBar() {
  const container = document.getElementById('action-bar-container');
  if (!container) return;

  const variant = getCurrentVariant();
  if (!variant) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div class="action-bar">
      <button class="action-btn primary-action" id="copy-content-btn">
        📋 复制文案
      </button>
      <button class="action-btn" id="regenerate-btn">
        🔄 重新生成
      </button>
    </div>
  `;

  // Copy content
  document.getElementById('copy-content-btn').addEventListener('click', async () => {
    const text = variant.content;
    const ok = await copyToClipboard(text);
    if (ok) {
      showToast('已复制文案到剪贴板', 'success');
    } else {
      showToast('复制失败，请手动复制', 'error');
    }
  });

  // Regenerate this variant
  document.getElementById('regenerate-btn').addEventListener('click', async () => {
    if (state.isLoading) return;

    state.isLoading = true;
    state.error = null;

    try {
      const payload = getGeneratePayload();
      payload.num_variants = 1;
      const response = await generateContent(payload);
      if (response.variants?.length > 0) {
        const newVariant = { ...response.variants[0], index: state.activeVariant, label: state.results[state.activeVariant]?.label || '版本 A' };
        const updated = [...state.results];
        updated[state.activeVariant] = newVariant;
        state.results = updated;
      }
    } catch (err) {
      showToast(err.message || '重新生成失败', 'error');
    } finally {
      state.isLoading = false;
    }
  });
}
