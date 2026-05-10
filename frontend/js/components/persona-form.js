import { state } from '../state.js';
import { createPersona, updatePersona, deletePersona } from '../api.js';
import { showToast } from '../utils/helpers.js';

export function renderPersonaForm() {
  const overlay = document.getElementById('modal-overlay');
  if (!overlay) return;

  function refresh() {
    const isOpen = state.isPersonaFormOpen;
    const editTarget = state.personaEditTarget;
    const isEdit = !!editTarget;

    overlay.className = `modal-overlay ${isOpen ? 'open' : ''}`;

    if (!isOpen) {
      overlay.innerHTML = '';
      return;
    }

    const data = editTarget || {};
    const platformOptions = ['微信公众号', '小红书', '抖音', '微博', 'B站', '知乎', '今日头条'];

    overlay.innerHTML = `
      <div class="modal-content">
        <h2 class="modal-title">${isEdit ? '编辑人设' : '创建新人设'}</h2>
        <form id="persona-form">
          <div style="display: grid; grid-template-columns: 60px 1fr; gap: var(--space-3); margin-bottom: var(--space-4);">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">头像</label>
              <input type="text" class="form-input" id="pf-avatar" value="${data.avatar_emoji || '👤'}" maxlength="5" style="text-align:center;font-size:24px;padding:var(--space-2)">
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">人设名称 <span style="color:var(--color-error)">*</span></label>
              <input type="text" class="form-input" id="pf-name" value="${data.name || ''}" maxlength="30" required placeholder="例如：美妆种草官">
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">角色定位 <span style="color:var(--color-error)">*</span></label>
            <textarea class="form-textarea" id="pf-role" maxlength="500" required placeholder="描述这个人设的角色定位、专业领域和特点，例如：拥有5年美妆经验的专业种草博主，擅长平价好物推荐">${data.role_description || ''}</textarea>
          </div>

          <div class="form-group">
            <label class="form-label">说话风格 <span class="optional">(选填)</span></label>
            <input type="text" class="form-input" id="pf-style" value="${data.speaking_style || ''}" maxlength="300" placeholder="例如：亲切活泼，像闺蜜聊天，多用感叹词">
          </div>

          <div class="form-group">
            <label class="form-label">语气语调 <span class="optional">(选填)</span></label>
            <input type="text" class="form-input" id="pf-tone" value="${data.tone || ''}" maxlength="100" placeholder="例如：轻松自然、温暖治愈">
          </div>

          <div class="form-group">
            <label class="form-label">目标受众 <span class="optional">(选填)</span></label>
            <input type="text" class="form-input" id="pf-audience" value="${data.target_audience || ''}" maxlength="200" placeholder="例如：18-30岁女性，学生党和职场新人">
          </div>

          <div class="form-group">
            <label class="form-label">偏好平台 <span class="optional">(选填)</span></label>
            <div style="display:flex;flex-wrap:wrap;gap:var(--space-2)" id="pf-platforms">
              ${platformOptions.map(pl => {
                const checked = (data.platform_preferences || []).includes(pl);
                return `<label style="font-size:var(--font-size-sm);cursor:pointer;display:flex;align-items:center;gap:4px">
                  <input type="checkbox" value="${pl}" ${checked ? 'checked' : ''}> ${pl}
                </label>`;
              }).join('')}
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">示例文案 <span class="optional">(选填)</span></label>
            <textarea class="form-textarea" id="pf-sample" maxlength="1000" placeholder="贴一段这个人设的典型文案作为参考，帮助 AI 更好地理解风格">${data.sample_text || ''}</textarea>
          </div>

          <div class="form-actions">
            ${isEdit ? '<button type="button" class="form-btn danger" id="pf-delete">删除人设</button>' : ''}
            <button type="button" class="form-btn" id="pf-cancel">取消</button>
            <button type="submit" class="form-btn primary">${isEdit ? '保存修改' : '创建人设'}</button>
          </div>
        </form>
      </div>
    `;

    // Close on overlay click
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        state.isPersonaFormOpen = false;
      }
    });

    // Cancel button
    document.getElementById('pf-cancel').addEventListener('click', () => {
      state.isPersonaFormOpen = false;
    });

    // Delete button (edit mode only)
    const deleteBtn = document.getElementById('pf-delete');
    if (deleteBtn) {
      deleteBtn.addEventListener('click', async () => {
        if (!confirm('确定要删除这个人设吗？')) return;
        try {
          await deletePersona(data.id);
          state.personas = state.personas.filter(p => p.id !== data.id);
          if (state.activePersonaId === data.id) {
            state.activePersonaId = null;
          }
          state.isPersonaFormOpen = false;
          showToast('人设已删除', 'success');
        } catch (err) {
          showToast(err.message || '删除失败', 'error');
        }
      });
    }

    // Submit
    document.getElementById('persona-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('pf-name').value.trim(),
        avatar_emoji: document.getElementById('pf-avatar').value.trim() || '👤',
        role_description: document.getElementById('pf-role').value.trim(),
        speaking_style: document.getElementById('pf-style').value.trim(),
        tone: document.getElementById('pf-tone').value.trim(),
        target_audience: document.getElementById('pf-audience').value.trim(),
        platform_preferences: Array.from(document.querySelectorAll('#pf-platforms input:checked')).map(cb => cb.value),
        sample_text: document.getElementById('pf-sample').value.trim(),
      };

      if (!payload.name || !payload.role_description) {
        showToast('请填写人设名称和角色定位', 'error');
        return;
      }

      try {
        if (isEdit) {
          const updated = await updatePersona(data.id, payload);
          state.personas = state.personas.map(p => p.id === data.id ? updated : p);
        } else {
          const created = await createPersona(payload);
          state.personas = [...state.personas, created];
        }
        state.isPersonaFormOpen = false;
        showToast(isEdit ? '人设已更新' : '人设已创建', 'success');
      } catch (err) {
        showToast(err.message || '操作失败', 'error');
      }
    });
  }

  refresh();
  state.subscribe('isPersonaFormOpen', refresh);
}
