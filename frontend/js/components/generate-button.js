import { state, getGeneratePayload, canGenerate } from '../state.js';
import { generateContent } from '../api.js';
import { $, showToast } from '../utils/helpers.js';

export function renderGenerateButton() {
  const container = $('generate-btn-container');
  if (!container) return;

  container.innerHTML = `
    <button class="generate-btn" id="generate-btn" ${canGenerate() ? '' : 'disabled'}>
      <span class="btn-spinner"></span>
      <span class="btn-text">✨ 生成文案</span>
    </button>
  `;

  const btn = $('generate-btn');

  btn.addEventListener('click', async () => {
    if (!canGenerate()) return;

    state.isLoading = true;
    state.error = null;
    state.results = [];
    state.activeVariant = 0;

    try {
      const payload = getGeneratePayload();
      const response = await generateContent(payload);
      state.results = response.variants || [];
      if (state.results.length === 0) {
        state.error = '未能生成内容，请换个主题试试';
      }
    } catch (err) {
      state.error = err.message || '生成失败，请稍后重试';
      showToast(state.error, 'error');
    } finally {
      state.isLoading = false;
    }
  });

  // Enable/disable based on topic and loading state
  const updateBtn = () => {
    const ok = canGenerate();
    btn.disabled = !ok;
    if (state.isLoading) {
      btn.classList.add('loading');
    } else {
      btn.classList.remove('loading');
    }
  };

  state.subscribe('topic', updateBtn);
  state.subscribe('isLoading', updateBtn);
}
