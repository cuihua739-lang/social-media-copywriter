import { state, getCurrentVideoVariant, getVideoGeneratePayload } from '../state.js';
import { generateVideo } from '../api.js';
import { copyToClipboard, showToast, escapeHtml } from '../utils/helpers.js';

export function renderVideoResultPanel() {
  const container = document.getElementById('video-result-panel-container');
  if (!container) return;

  function refresh() {
    if (state.videoIsLoading) {
      renderLoading();
    } else if (state.videoError) {
      renderError();
    } else if (state.videoResults.length > 0) {
      renderResults();
    } else {
      renderEmpty();
    }
  }

  function renderLoading() {
    container.innerHTML = `<div style="padding: var(--space-5);">
      <div class="skeleton skeleton-line"></div>
      <div class="skeleton skeleton-line medium"></div>
      <div class="skeleton skeleton-line short"></div>
      <div class="skeleton skeleton-line"></div>
      <div class="skeleton skeleton-line medium"></div>
      <div style="margin-top: var(--space-4);">
        <span class="skeleton skeleton-chip"></span>
        <span class="skeleton skeleton-chip"></span>
        <span class="skeleton skeleton-chip"></span>
      </div>
    </div>`;
  }

  function renderError() {
    container.innerHTML = `<div class="error-state">
      <div class="error-icon">⚠️</div>
      <div class="error-message">${state.videoError}</div>
      <button class="retry-btn" id="video-retry-btn">🔄 重新尝试</button>
    </div>`;
    document.getElementById('video-retry-btn')?.addEventListener('click', () => {
      state.videoError = null;
      document.getElementById('video-generate-btn')?.click();
    });
  }

  function renderEmpty() {
    container.innerHTML = `<div class="empty-state">
      <div class="empty-icon">🎬</div>
      <div class="empty-title">生成你的视频 Prompt</div>
      <div class="empty-desc">
        在左侧输入视频主题、选择 AI 工具和风格，<br>
        AI 将为你生成专业的视频提示词和分镜方案。
      </div>
    </div>`;
  }

  function renderResults() {
    const results = state.videoResults;
    const active = Math.min(state.videoActiveVariant, results.length - 1);
    const variant = results[active];
    if (!variant) return;

    const toolName = state.config?.video_tools?.find(t => t.id === variant.metadata?.tool)?.name || '';

    container.innerHTML = `
      <div class="variant-tabs" id="video-variant-tabs">
        ${results.map((v, i) => `
          <button class="variant-tab ${i === active ? 'active' : ''}" data-index="${i}">${v.label}</button>
        `).join('')}
      </div>

      <div class="result-meta">
        <span class="platform-badge" style="background: var(--color-${variant.metadata?.tool})">${toolName}</span>
      </div>

      <div class="video-prompt-section">
        <div class="video-prompt-label">
          🇨🇳 中文 Prompt
          <button class="copy-inline" id="copy-prompt-cn">📋 复制</button>
        </div>
        <div class="video-prompt-text">${escapeHtml(variant.prompt_cn)}</div>
      </div>

      ${variant.prompt_en ? `
      <div class="video-prompt-section">
        <div class="video-prompt-label">
          🇺🇸 English Prompt
          <button class="copy-inline" id="copy-prompt-en">📋 复制</button>
        </div>
        <div class="video-prompt-text en">${escapeHtml(variant.prompt_en)}</div>
      </div>
      ` : ''}

      ${variant.shot_breakdown?.length ? `
      <div class="video-prompt-section">
        <div class="video-prompt-label">🎞️ 分镜脚本</div>
        <div style="overflow-x:auto">
          <table class="shot-table">
            <thead>
              <tr>
                <th>镜号</th>
                <th>画面描述</th>
                <th>时长</th>
                <th>镜头</th>
                <th>转场</th>
              </tr>
            </thead>
            <tbody>
              ${variant.shot_breakdown.map(s => `
                <tr>
                  <td class="shot-num">#${s.shot}</td>
                  <td>${escapeHtml(s.desc_cn)}${s.desc_en ? `<br><span style="color:var(--color-text-muted);font-size:var(--font-size-xs)">${escapeHtml(s.desc_en)}</span>` : ''}</td>
                  <td>${escapeHtml(s.duration || '')}</td>
                  <td>${escapeHtml(s.camera || '')}</td>
                  <td>${escapeHtml(s.transition || '')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
      ` : ''}

      ${(variant.suggested_music || variant.negative_prompt) ? `
      <div class="video-meta-row">
        ${variant.suggested_music ? `
        <div class="video-meta-item">
          <div class="label">🎵 建议配乐</div>
          <div>${escapeHtml(variant.suggested_music)}</div>
        </div>` : ''}
        ${variant.negative_prompt ? `
        <div class="video-meta-item">
          <div class="label">🚫 负面提示词</div>
          <div>${escapeHtml(variant.negative_prompt)}</div>
        </div>` : ''}
      </div>
      ` : ''}

      <div class="action-bar">
        <button class="action-btn primary-action" id="copy-video-all">
          📋 复制全部
        </button>
        <button class="action-btn" id="video-regenerate-btn">
          🔄 重新生成
        </button>
      </div>
    `;

    wireResultEvents(variant, active);
  }

  function wireResultEvents(variant, active) {
    // Variant tabs
    document.querySelectorAll('#video-variant-tabs .variant-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        state.videoActiveVariant = parseInt(tab.dataset.index);
      });
    });

    // Copy buttons
    document.getElementById('copy-prompt-cn')?.addEventListener('click', async () => {
      const ok = await copyToClipboard(variant.prompt_cn);
      if (ok) showToast('已复制中文 Prompt', 'success');
    });

    document.getElementById('copy-prompt-en')?.addEventListener('click', async () => {
      const ok = await copyToClipboard(variant.prompt_en);
      if (ok) showToast('已复制英文 Prompt', 'success');
    });

    document.getElementById('copy-video-all')?.addEventListener('click', async () => {
      const parts = [`【中文 Prompt】\n${variant.prompt_cn}`];
      if (variant.prompt_en) parts.push(`【English Prompt】\n${variant.prompt_en}`);
      if (variant.suggested_music) parts.push(`【建议配乐】${variant.suggested_music}`);
      if (variant.negative_prompt) parts.push(`【负面提示词】${variant.negative_prompt}`);
      const ok = await copyToClipboard(parts.join('\n\n'));
      if (ok) showToast('已复制全部内容', 'success');
    });

    document.getElementById('video-regenerate-btn')?.addEventListener('click', async () => {
      if (state.videoIsLoading) return;
      state.videoIsLoading = true;
      state.videoError = null;
      try {
        const payload = getVideoGeneratePayload();
        payload.num_variants = 1;
        const response = await generateVideo(payload);
        if (response.variants?.length > 0) {
          const newVariant = { ...response.variants[0], index: active, label: state.videoResults[active]?.label || '方案 A' };
          const updated = [...state.videoResults];
          updated[active] = newVariant;
          state.videoResults = updated;
        }
      } catch (err) {
        showToast(err.message || '重新生成失败', 'error');
      } finally {
        state.videoIsLoading = false;
      }
    });
  }

  refresh();
  state.subscribe('videoResults', refresh);
  state.subscribe('videoActiveVariant', refresh);
  state.subscribe('videoIsLoading', refresh);
  state.subscribe('videoError', refresh);
}
