// Reactive state store using Proxy
// Components subscribe to state changes via subscribe()
// and the state is updated via direct property assignment

function createStore(initialState) {
  const listeners = new Map(); // key -> Set of callbacks
  let notifying = false;

  const handler = {
    set(target, property, value) {
      const oldValue = target[property];
      target[property] = value;

      if (oldValue !== value && !notifying) {
        notifying = true;
        // Notify specific key listeners
        const keyListeners = listeners.get(property);
        if (keyListeners) {
          keyListeners.forEach(fn => {
            try { fn(value, oldValue); } catch (e) { console.error(e); }
          });
        }
        // Notify wildcard listeners
        const allListeners = listeners.get('*');
        if (allListeners) {
          allListeners.forEach(fn => {
            try { fn(property, value, oldValue); } catch (e) { console.error(e); }
          });
        }
        notifying = false;
      }
      return true;
    },
  };

  const state = new Proxy(initialState, handler);

  state.subscribe = function (key, callback) {
    if (!listeners.has(key)) {
      listeners.set(key, new Set());
    }
    listeners.get(key).add(callback);
    // Return unsubscribe function
    return () => {
      const set = listeners.get(key);
      if (set) set.delete(callback);
    };
  };

  return state;
}

// App state shape
export const state = createStore({
  // Config (loaded from API)
  config: null,
  configLoaded: false,

  // Tab navigation
  activeTab: 'text',     // 'text' | 'video' | 'persona'

  // User selections - text
  topic: '',
  platform: 'xiaohongshu',
  contentType: 'recommendation',
  style: 'humorous',
  toneLevel: 3,
  lengthLevel: 3,
  emojiLevel: 'moderate',
  numVariants: 1,

  // Persona - global
  personas: [],
  personasLoaded: false,
  activePersonaId: null,

  // Video generation
  videoTopic: '',
  videoTool: 'sora',
  videoStyle: 'cinematic',
  shotType: 'medium',
  cameraMovement: '',
  lighting: 'natural',
  mood: '',
  duration: '10s',
  aspectRatio: '16:9',
  videoNumVariants: 1,
  videoResults: [],
  videoActiveVariant: 0,
  videoIsLoading: false,
  videoIsAdvancedOpen: false,
  videoError: null,

  // Results - text
  results: [],
  activeVariant: 0,

  // UI state
  isLoading: false,
  isAdvancedOpen: false,
  error: null,
  backendConnected: false,
  isPersonaFormOpen: false,
  personaEditTarget: null,
});

// Computed helpers
export function getCurrentVariant() {
  if (!state.results.length) return null;
  const idx = Math.min(state.activeVariant, state.results.length - 1);
  return state.results[idx] || null;
}

export function getGeneratePayload() {
  return {
    topic: state.topic,
    platform: state.platform,
    content_type: state.contentType,
    style: state.style,
    tone_level: state.toneLevel,
    length_level: state.lengthLevel,
    emoji_level: state.emojiLevel,
    num_variants: state.numVariants,
    persona_id: state.activePersonaId,
  };
}

export function canGenerate() {
  return state.topic.trim().length > 0 && state.platform && !state.isLoading;
}

export function getActivePersona() {
  if (!state.activePersonaId || !state.personas.length) return null;
  return state.personas.find(p => p.id === state.activePersonaId) || null;
}

export function getCurrentVideoVariant() {
  if (!state.videoResults.length) return null;
  const idx = Math.min(state.videoActiveVariant, state.videoResults.length - 1);
  return state.videoResults[idx] || null;
}

export function getVideoGeneratePayload() {
  return {
    topic: state.videoTopic,
    tool: state.videoTool,
    style: state.videoStyle,
    shot_type: state.shotType,
    camera_movement: state.cameraMovement,
    lighting: state.lighting,
    mood: state.mood,
    duration: state.duration,
    aspect_ratio: state.aspectRatio,
    num_variants: state.videoNumVariants,
    persona_id: state.activePersonaId,
  };
}

export function canGenerateVideo() {
  return state.videoTopic.trim().length > 0 && state.videoTool && !state.videoIsLoading;
}
