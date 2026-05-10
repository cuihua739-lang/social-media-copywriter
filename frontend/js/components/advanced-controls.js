import { state } from '../state.js';
import { TONE_LABELS, LENGTH_LABELS, EMOJI_LABELS } from '../utils/constants.js';
import { $ } from '../utils/helpers.js';

export function renderAdvancedControls() {
  const container = $('advanced-controls-container');
  if (!container) return;

  const toneLabel = TONE_LABELS[state.toneLevel];
  const lengthLabel = LENGTH_LABELS[state.lengthLevel];
  const isOpen = state.isAdvancedOpen;

  container.innerHTML = `
    <div class="advanced-toggle ${isOpen ? 'open' : ''}" id="advanced-toggle">
      <span class="arrow">▶</span> 高级设置
    </div>
    <div class="advanced-panel ${isOpen ? 'open' : ''}" id="advanced-panel">
      <div class="control-group">
        <div class="control-label">
          <span>语气风格</span>
          <span class="control-value" id="tone-value">${toneLabel}</span>
        </div>
        <input type="range" class="control-slider" id="tone-slider"
               min="1" max="5" value="${state.toneLevel}" step="1">
        <div class="slider-labels">
          <span>正式</span><span>适中</span><span>随性</span>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label">
          <span>内容长度</span>
          <span class="control-value" id="length-value">${lengthLabel}</span>
        </div>
        <input type="range" class="control-slider" id="length-slider"
               min="1" max="5" value="${state.lengthLevel}" step="1">
        <div class="slider-labels">
          <span>精简</span><span>适中</span><span>详尽</span>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label"><span>Emoji 密度</span></div>
        <div class="toggle-group" id="emoji-toggle-group">
          <button class="toggle-btn ${state.emojiLevel === 'none' ? 'selected' : ''}"
                  data-level="none">${EMOJI_LABELS.none}</button>
          <button class="toggle-btn ${state.emojiLevel === 'moderate' ? 'selected' : ''}"
                  data-level="moderate">${EMOJI_LABELS.moderate}</button>
          <button class="toggle-btn ${state.emojiLevel === 'rich' ? 'selected' : ''}"
                  data-level="rich">${EMOJI_LABELS.rich}</button>
        </div>
      </div>

      <div class="control-group">
        <div class="control-label"><span>生成版本数</span></div>
        <div class="stepper">
          <button class="stepper-btn" id="variant-decr" ${state.numVariants <= 1 ? 'disabled' : ''}>−</button>
          <span class="stepper-value" id="variant-value">${state.numVariants}</span>
          <button class="stepper-btn" id="variant-incr" ${state.numVariants >= 5 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    </div>
  `;

  // Toggle advanced panel
  $('advanced-toggle').addEventListener('click', () => {
    state.isAdvancedOpen = !state.isAdvancedOpen;
  });

  state.subscribe('isAdvancedOpen', (open) => {
    const toggle = $('advanced-toggle');
    const panel = $('advanced-panel');
    if (toggle) toggle.classList.toggle('open', open);
    if (panel) panel.classList.toggle('open', open);
  });

  // Tone slider
  $('tone-slider').addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.toneLevel = val;
    $('tone-value').textContent = TONE_LABELS[val];
  });

  // Length slider
  $('length-slider').addEventListener('input', (e) => {
    const val = parseInt(e.target.value);
    state.lengthLevel = val;
    $('length-value').textContent = LENGTH_LABELS[val];
  });

  // Emoji toggle
  $('emoji-toggle-group').querySelectorAll('.toggle-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.emojiLevel = btn.dataset.level;
    });
  });

  state.subscribe('emojiLevel', (level) => {
    $('emoji-toggle-group').querySelectorAll('.toggle-btn').forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.level === level);
    });
  });

  // Variant stepper
  $('variant-decr').addEventListener('click', () => {
    if (state.numVariants > 1) state.numVariants--;
  });
  $('variant-incr').addEventListener('click', () => {
    if (state.numVariants < 5) state.numVariants++;
  });

  state.subscribe('numVariants', (val) => {
    $('variant-value').textContent = val;
    $('variant-decr').disabled = val <= 1;
    $('variant-incr').disabled = val >= 5;
  });
}
