import { state } from './state.js';
import { fetchConfig, checkHealth, fetchPersonas } from './api.js';
import { showToast } from './utils/helpers.js';
import { renderTabBar, showTabPanel } from './components/tab-bar.js';
import { renderPersonaSelector } from './components/persona-selector.js';
import { renderPersonaPanel } from './components/persona-panel.js';
import { renderPersonaForm } from './components/persona-form.js';
import { renderTopicInput } from './components/topic-input.js';
import { renderPlatformSelector } from './components/platform-selector.js';
import { renderTypeSelector } from './components/type-selector.js';
import { renderStyleSelector } from './components/style-selector.js';
import { renderAdvancedControls } from './components/advanced-controls.js';
import { renderGenerateButton } from './components/generate-button.js';
import { renderResultPanel } from './components/result-panel.js';
import { renderVideoInputPanel } from './components/video-input-panel.js';
import { renderVideoResultPanel } from './components/video-result-panel.js';

// Initialize dropdown state
state._personaDropdownOpen = false;

async function init() {
  // Check backend health
  const connected = await checkHealth();
  state.backendConnected = connected;
  updateConnectionStatus(connected);

  if (!connected) {
    showToast('后端服务未连接，请确保已启动后端服务', 'error');
  }

  // Load config
  try {
    const config = await fetchConfig();
    state.config = config;
    state.configLoaded = true;
  } catch (err) {
    showToast('配置加载失败，请检查后端服务是否正常运行', 'error');
    return;
  }

  // Load personas
  try {
    const personas = await fetchPersonas();
    state.personas = personas;
    state.personasLoaded = true;
  } catch (err) {
    console.warn('人设加载失败:', err);
    state.personas = [];
  }

  // Render tab bar
  renderTabBar();
  showTabPanel('text');

  // Render text panel components
  renderPersonaSelector('text-persona-selector');
  renderTopicInput();
  renderPlatformSelector();
  renderTypeSelector();
  renderStyleSelector();
  renderAdvancedControls();
  renderGenerateButton();
  renderResultPanel();

  // Render video panel components
  renderPersonaSelector('video-persona-selector');
  renderVideoInputPanel();
  renderVideoResultPanel();

  // Render persona panel + form
  renderPersonaPanel();
  renderPersonaForm();

  // Re-render tab-specific content on tab switch
  state.subscribe('activeTab', (tab) => {
    if (tab === 'persona') {
      // Reload personas when switching to persona tab
      fetchPersonas().then(p => { state.personas = p; }).catch(() => {});
      renderPersonaPanel();
    }
  });
}

function updateConnectionStatus(connected) {
  const dot = document.getElementById('status-dot');
  const text = document.getElementById('status-text');
  if (!dot || !text) return;

  dot.className = `status-dot ${connected ? 'connected' : 'disconnected'}`;
  text.textContent = connected ? '已连接' : '未连接';
}

// Keyboard shortcut: Ctrl+Enter to generate
document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    if (state.activeTab === 'video') {
      const btn = document.getElementById('video-generate-btn');
      if (btn && !btn.disabled) btn.click();
    } else {
      const btn = document.getElementById('generate-btn');
      if (btn && !btn.disabled) btn.click();
    }
  }
});

// Start app when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
