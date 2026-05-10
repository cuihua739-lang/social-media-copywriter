import { state, canGenerateVideo, getVideoGeneratePayload } from '../state.js';
import { generateVideo } from '../api.js';
import { showToast } from '../utils/helpers.js';

const TOOL_ICONS = { sora: '🎬', runway: '🎥', kling: '🎞️', jimeng: '✨', pika: '🎯', vidu: '📽️' };
const STYLE_ICONS = { cinematic: '🎬', anime: '🎨', realistic: '📷', cyberpunk: '🤖', chinese_ink: '🖌️', minimalist: '⚪', vintage: '📸', fantasy: '🔮' };
const SHOT_LABELS = {
  close_up: '特写', medium: '中景', wide: '全景', aerial: '航拍',
  tracking: '跟拍', slow_motion: '慢动作', timelapse: '延时', long_take: '一镜到底', zoom: '推拉变焦',
};

export function renderVideoInputPanel() {
  const container = document.getElementById('video-input-panel-container');
  if (!container) return;

  function refresh() {
    const tools = state.config?.video_tools || [];
    const styles = state.config?.video_styles || [];

    container.innerHTML = `
      <div>
        <div class="section-label">视频主题/场景描述</div>
        <textarea class="topic-textarea" id="video-topic-textarea"
                  placeholder="描述你想生成的视频场景，如：一只白猫在雨天的窗边发呆，窗外是朦胧的城市夜景..."
                  maxlength="500">${state.videoTopic}</textarea>
      </div>

      <div>
        <div class="section-label">AI 视频工具</div>
        <div class="platform-grid" id="video-tool-grid">
          ${tools.map(t => {
            const color = `var(--color-${t.id}, #666)`;
            const icon = TOOL_ICONS[t.id] || '🎬';
            const sel = state.videoTool === t.id ? 'selected' : '';
            return `<div class="platform-card ${sel}" data-tool="${t.id}" style="--card-color: ${color}">
              <span class="platform-icon">${icon}</span>
              <span class="platform-name">${t.name}</span>
              <span class="platform-chars">${t.prompt_language}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="section-label">视觉风格</div>
        <div class="style-tags" id="video-style-tags">
          ${styles.map(s => {
            const icon = STYLE_ICONS[s.id] || '🎨';
            const sel = state.videoStyle === s.id ? 'selected' : '';
            return `<span class="style-tag ${sel}" data-style="${s.id}"
                        style="background:${sel ? (s.color || '#666') : 'var(--color-border-light)'}; color:${sel ? 'white' : 'var(--color-text-secondary)'}">
              ${icon} ${s.name}
            </span>`;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="section-label">镜头类型</div>
        <div class="type-chips" id="shot-type-chips">
          ${Object.entries(SHOT_LABELS).map(([id, label]) => {
            const sel = state.shotType === id ? 'selected' : '';
            return `<span class="type-chip ${sel}" data-shot="${id}">${label}</span>`;
          }).join('')}
        </div>
      </div>

      <div id="video-advanced-container">
        <div class="advanced-toggle ${state.videoIsAdvancedOpen ? 'open' : ''}" id="video-advanced-toggle">
          <span class="arrow">▶</span> 高级设置
        </div>
        <div class="advanced-panel ${state.videoIsAdvancedOpen ? 'open' : ''}" id="video-advanced-panel">
          <div class="form-group" style="margin-bottom: var(--space-3);">
            <label class="form-label">运镜方式</label>
            <input type="text" class="form-input" id="video-camera-movement"
                   value="${state.cameraMovement}" maxlength="100"
                   placeholder="推、拉、摇、移、跟、升、降...">
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">灯光风格</label>
              <input type="text" class="form-input" id="video-lighting"
                     value="${state.lighting}" maxlength="100"
                     placeholder="自然光、柔光、逆光...">
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">情绪氛围</label>
              <input type="text" class="form-input" id="video-mood"
                     value="${state.mood}" maxlength="100"
                     placeholder="温暖、忧郁、紧张...">
            </div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-3);">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">时长</label>
              <select class="form-input" id="video-duration" style="width:100%">
                ${['5s','8s','10s','15s','30s','60s'].map(d =>
                  `<option value="${d}" ${state.duration === d ? 'selected' : ''}>${d}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">画幅比例</label>
              <select class="form-input" id="video-aspect-ratio" style="width:100%">
                ${['16:9','9:16','1:1','4:3','21:9'].map(r =>
                  `<option value="${r}" ${state.aspectRatio === r ? 'selected' : ''}>${r}</option>`
                ).join('')}
              </select>
            </div>
          </div>
          <div class="control-group">
            <div class="control-label"><span>生成方案数</span></div>
            <div class="stepper">
              <button class="stepper-btn" id="video-variant-decr" ${state.videoNumVariants <= 1 ? 'disabled' : ''}>−</button>
              <span class="stepper-value" id="video-variant-value">${state.videoNumVariants}</span>
              <button class="stepper-btn" id="video-variant-incr" ${state.videoNumVariants >= 3 ? 'disabled' : ''}>+</button>
            </div>
          </div>
        </div>
      </div>

      <button class="generate-btn" id="video-generate-btn" ${canGenerateVideo() ? '' : 'disabled'}>
        <span class="btn-spinner"></span>
        <span class="btn-text">🎬 生成视频 Prompt</span>
      </button>
    `;

    wireEvents();
  }

  function wireEvents() {
    // Topic
    const textarea = document.getElementById('video-topic-textarea');
    if (textarea) {
      textarea.addEventListener('input', () => { state.videoTopic = textarea.value; });
    }

    // Tool cards
    document.querySelectorAll('#video-tool-grid .platform-card').forEach(card => {
      card.addEventListener('click', () => { state.videoTool = card.dataset.tool; });
    });

    // Style chips
    document.querySelectorAll('#video-style-tags .style-tag').forEach(tag => {
      tag.addEventListener('click', () => { state.videoStyle = tag.dataset.style; });
    });

    // Shot type chips
    document.querySelectorAll('#shot-type-chips .type-chip').forEach(chip => {
      chip.addEventListener('click', () => { state.shotType = chip.dataset.shot; });
    });

    // Advanced toggle
    const advToggle = document.getElementById('video-advanced-toggle');
    if (advToggle) {
      advToggle.addEventListener('click', () => { state.videoIsAdvancedOpen = !state.videoIsAdvancedOpen; });
    }

    // Advanced fields
    ['video-camera-movement', 'video-lighting', 'video-mood'].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const key = id.replace('video-', '').replace('-', '');
        const stateKey = id === 'video-camera-movement' ? 'cameraMovement' :
                          id === 'video-lighting' ? 'lighting' : 'mood';
        state[stateKey] = el.value;
      });
    });

    const durEl = document.getElementById('video-duration');
    if (durEl) durEl.addEventListener('change', () => { state.duration = durEl.value; });

    const arEl = document.getElementById('video-aspect-ratio');
    if (arEl) arEl.addEventListener('change', () => { state.aspectRatio = arEl.value; });

    // Variant stepper
    const decr = document.getElementById('video-variant-decr');
    const incr = document.getElementById('video-variant-incr');
    if (decr) decr.addEventListener('click', () => { if (state.videoNumVariants > 1) state.videoNumVariants--; });
    if (incr) incr.addEventListener('click', () => { if (state.videoNumVariants < 3) state.videoNumVariants++; });

    // Generate button
    const genBtn = document.getElementById('video-generate-btn');
    if (genBtn) {
      genBtn.addEventListener('click', async () => {
        if (!canGenerateVideo()) return;
        state.videoIsLoading = true;
        state.videoError = null;
        state.videoResults = [];
        state.videoActiveVariant = 0;
        try {
          const payload = getVideoGeneratePayload();
          const response = await generateVideo(payload);
          state.videoResults = response.variants || [];
          if (state.videoResults.length === 0) {
            state.videoError = '未能生成内容，请换个主题试试';
            showToast(state.videoError, 'error');
          }
        } catch (err) {
          state.videoError = err.message || '生成失败';
          showToast(state.videoError, 'error');
        } finally {
          state.videoIsLoading = false;
        }
      });
    }

    // Update button state
    const updateBtn = () => {
      if (genBtn) {
        genBtn.disabled = !canGenerateVideo();
        genBtn.classList.toggle('loading', state.videoIsLoading);
      }
    };
    state.subscribe('videoTopic', updateBtn);
    state.subscribe('videoIsLoading', updateBtn);
  }

  refresh();

  // Re-render on state changes
  state.subscribe('videoTool', refresh);
  state.subscribe('videoStyle', refresh);
  state.subscribe('shotType', refresh);
  state.subscribe('videoIsAdvancedOpen', refresh);
  state.subscribe('videoNumVariants', refresh);
  state.subscribe('configLoaded', refresh);
}
