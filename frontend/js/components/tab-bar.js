import { state } from '../state.js';
import { $ } from '../utils/helpers.js';

export function renderTabBar() {
  const container = $('tab-bar');
  if (!container) return;

  const tabs = [
    { id: 'text', label: '📝 文案生成' },
    { id: 'video', label: '🎬 视频Prompt' },
    { id: 'persona', label: '👤 人设管理' },
  ];

  container.innerHTML = tabs.map(t => `
    <button class="tab-btn ${state.activeTab === t.id ? 'active' : ''}"
            data-tab="${t.id}">${t.label}</button>
  `).join('');

  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.activeTab = btn.dataset.tab;
    });
  });

  state.subscribe('activeTab', (tab) => {
    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    showTabPanel(tab);
  });
}

export function showTabPanel(tab) {
  document.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.toggle('visible', p.dataset.tab === tab);
  });
}
