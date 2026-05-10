import { state, getCurrentVariant } from '../state.js';
import { $ } from '../utils/helpers.js';
import { renderContentDisplay } from './content-display.js';
import { renderHashtagBar } from './hashtag-bar.js';
import { renderActionBar } from './action-bar.js';

export function renderResultPanel() {
  const container = $('result-panel-container');
  if (!container) return;

  function refresh() {
    if (state.isLoading) {
      renderLoading();
    } else if (state.error) {
      renderError();
    } else if (state.results.length > 0) {
      renderResults();
    } else {
      renderEmpty();
    }
  }

  function renderLoading() {
    container.innerHTML = `
      <div style="padding: var(--space-5);">
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line medium"></div>
        <div class="skeleton skeleton-line short"></div>
        <div class="skeleton skeleton-line"></div>
        <div class="skeleton skeleton-line medium"></div>
        <div class="skeleton skeleton-line short"></div>
        <div style="margin-top: var(--space-4);">
          <span class="skeleton skeleton-chip"></span>
          <span class="skeleton skeleton-chip"></span>
          <span class="skeleton skeleton-chip"></span>
        </div>
      </div>
    `;
  }

  function renderError() {
    container.innerHTML = `
      <div class="error-state">
        <div class="error-icon">⚠️</div>
        <div class="error-message">${state.error}</div>
        <button class="retry-btn" id="retry-btn">🔄 重新尝试</button>
      </div>
    `;
    $('retry-btn').addEventListener('click', () => {
      state.error = null;
      document.getElementById('generate-btn')?.click();
    });
  }

  function renderEmpty() {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">✍️</div>
        <div class="empty-title">开始创作你的文案</div>
        <div class="empty-desc">
          在左侧选择平台、内容类型和风格，<br>
          输入主题后点击「生成文案」按钮，<br>
          AI 将为你生成专属的优质文案。
        </div>
      </div>
    `;
  }

  function renderResults() {
    const results = state.results;
    const active = Math.min(state.activeVariant, results.length - 1);

    container.innerHTML = `
      <div class="variant-tabs" id="variant-tabs">
        ${results.map((v, i) => `
          <button class="variant-tab ${i === active ? 'active' : ''}"
                  data-index="${i}">${v.label}</button>
        `).join('')}
      </div>
      <div class="result-meta" id="result-meta"></div>
      <div id="content-display-container"></div>
      <div id="hashtag-bar-container"></div>
      <div id="action-bar-container"></div>
    `;

    // Wire tab clicks
    container.querySelectorAll('.variant-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.activeVariant = parseInt(tab.dataset.index);
      });
    });

    // Render sub-components
    renderContentDisplay();
    renderHashtagBar();
    renderActionBar();

    // Listen for tab switches
    state.subscribe('activeVariant', () => {
      container.querySelectorAll('.variant-tab').forEach(tab => {
        tab.classList.toggle('active', parseInt(tab.dataset.index) === state.activeVariant);
      });
      renderContentDisplay();
      renderHashtagBar();
      renderActionBar();
    });
  }

  // Initial render
  refresh();

  // Subscribe to relevant state changes
  state.subscribe('isLoading', refresh);
  state.subscribe('error', refresh);
  state.subscribe('results', refresh);
}
