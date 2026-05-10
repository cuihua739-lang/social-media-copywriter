import { state, getActivePersona } from '../state.js';
import { $ } from '../utils/helpers.js';

export function renderPersonaSelector(containerId) {
  const container = $(containerId);
  if (!container) return;

  function refresh() {
    const active = getActivePersona();
    const personas = state.personas || [];

    container.innerHTML = `
      <div class="persona-selector">
        <span class="persona-selector-label">🎭 人设:</span>
        <div class="persona-dropdown ${state._personaDropdownOpen ? 'open' : ''}" id="${containerId}-dropdown">
          <div class="persona-dropdown-trigger" id="${containerId}-trigger">
            <span>${active ? active.avatar_emoji + ' ' + active.name : '不使用人设'}</span>
            <span class="arrow">▼</span>
          </div>
          <div class="persona-dropdown-menu" id="${containerId}-menu">
            <div class="persona-option ${!state.activePersonaId ? 'selected' : ''}" data-id="">
              <span class="persona-none">不使用人设</span>
            </div>
            ${personas.map(p => `
              <div class="persona-option ${state.activePersonaId === p.id ? 'selected' : ''}" data-id="${p.id}">
                <span class="avatar-emoji">${p.avatar_emoji}</span>
                <span>${p.name}</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    // Toggle dropdown
    const trigger = container.querySelector('.persona-dropdown-trigger');
    const dropdown = container.querySelector('.persona-dropdown');
    trigger.addEventListener('click', (e) => {
      e.stopPropagation();
      state._personaDropdownOpen = !state._personaDropdownOpen;
      // Sync all persona selectors
      document.querySelectorAll('.persona-dropdown').forEach(d => {
        d.classList.toggle('open', d.id === dropdown.id && state._personaDropdownOpen);
      });
    });

    // Select option
    container.querySelectorAll('.persona-option').forEach(opt => {
      opt.addEventListener('click', (e) => {
        e.stopPropagation();
        state.activePersonaId = opt.dataset.id || null;
        state._personaDropdownOpen = false;
      });
    });
  }

  // Close dropdown on outside click
  document.addEventListener('click', () => {
    state._personaDropdownOpen = false;
  });

  // Initial render
  refresh();

  // Re-render when personas or selection changes
  state.subscribe('personas', () => refresh());
  state.subscribe('activePersonaId', () => refresh());
  state.subscribe('_personaDropdownOpen', () => refresh());
}
