import { state } from '../state.js';
import { deletePersona } from '../api.js';
import { showToast } from '../utils/helpers.js';

export function renderPersonaPanel() {
  const container = document.getElementById('persona-panel-container');
  if (!container) return;

  function refresh() {
    const personas = state.personas || [];

    container.innerHTML = `
      <div class="persona-panel">
        <div class="persona-toolbar">
          <div>
            <h2>👤 人设管理</h2>
            <span class="persona-count">共 ${personas.length} 个人设</span>
          </div>
          <button class="create-persona-btn" id="create-persona-btn">+ 创建新人设</button>
        </div>
        <div class="persona-card-grid" id="persona-card-grid">
          ${personas.length === 0 ? `
            <div class="persona-empty">
              <div class="persona-empty-icon">🎭</div>
              <p>还没有创建人设</p>
              <p style="font-size: var(--font-size-sm); margin-top: var(--space-2);">
                创建固定人设后，在生成文案或视频时选择人设，<br>AI 将自动采用该人设的口吻和风格进行创作。
              </p>
            </div>
          ` : personas.map(p => `
            <div class="persona-card">
              <div class="persona-card-header">
                <div class="persona-card-avatar">${p.avatar_emoji}</div>
                <span class="persona-card-name">${p.name}</span>
              </div>
              <div class="persona-card-role">${p.role_description}</div>
              <div class="persona-card-meta">
                ${(p.platform_preferences || []).map(pl => `<span class="persona-card-tag">${pl}</span>`).join('')}
                ${p.tone ? `<span class="persona-card-tag">${p.tone}</span>` : ''}
              </div>
              <div class="persona-card-actions">
                <button class="action-btn edit-persona-btn" data-id="${p.id}">✏️ 编辑</button>
                <button class="action-btn delete-persona-btn" data-id="${p.id}" style="color: var(--color-error)">🗑 删除</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    // Wire buttons
    const createBtn = document.getElementById('create-persona-btn');
    if (createBtn) {
      createBtn.addEventListener('click', () => {
        state.personaEditTarget = null;
        state.isPersonaFormOpen = true;
      });
    }

    container.querySelectorAll('.edit-persona-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const persona = state.personas.find(p => p.id === btn.dataset.id);
        if (persona) {
          state.personaEditTarget = persona;
          state.isPersonaFormOpen = true;
        }
      });
    });

    container.querySelectorAll('.delete-persona-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('确定要删除这个人设吗？此操作不可撤销。')) return;
        try {
          await deletePersona(btn.dataset.id);
          state.personas = state.personas.filter(p => p.id !== btn.dataset.id);
          if (state.activePersonaId === btn.dataset.id) {
            state.activePersonaId = null;
          }
          showToast('人设已删除', 'success');
        } catch (err) {
          showToast(err.message || '删除失败', 'error');
        }
      });
    });
  }

  refresh();
  state.subscribe('personas', refresh);
  state.subscribe('isPersonaFormOpen', refresh);
}
