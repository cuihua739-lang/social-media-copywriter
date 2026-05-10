import { state } from '../state.js';
import { QUICK_FILL_TOPICS } from '../utils/constants.js';
import { escapeHtml, $ } from '../utils/helpers.js';

export function renderTopicInput() {
  const container = $('topic-input-container');
  if (!container) return;

  container.innerHTML = `
    <textarea
      id="topic-textarea"
      class="topic-textarea"
      placeholder="输入主题、产品名或核心关键词，如：一款新上市的蓝牙降噪耳机..."
      maxlength="500"
    >${escapeHtml(state.topic)}</textarea>
    <span id="char-counter" class="char-counter">${state.topic.length}/500</span>
    <div class="quick-fill-chips">
      ${QUICK_FILL_TOPICS.map(t => `<span class="quick-fill-chip" data-topic="${escapeHtml(t)}">${escapeHtml(t)}</span>`).join('')}
    </div>
  `;

  const textarea = $('topic-textarea');
  const counter = $('char-counter');

  textarea.addEventListener('input', () => {
    state.topic = textarea.value;
    counter.textContent = `${textarea.value.length}/500`;
    counter.classList.toggle('over-limit', textarea.value.length > 450);
  });

  container.querySelectorAll('.quick-fill-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const topic = chip.dataset.topic;
      textarea.value = topic;
      state.topic = topic;
      counter.textContent = `${topic.length}/500`;
      textarea.focus();
    });
  });
}
