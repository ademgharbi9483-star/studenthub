<script setup>
// Petits messages en bas à droite (« toasts »)
// La liste est gérée par App.vue : chaque message disparaît tout seul après 3 secondes
defineProps({
  notifications: Array // [{ id, texte, type: 'succes' | 'info' | 'erreur' }]
})

const emit = defineEmits(['fermer'])

const icones = {
  succes: '✅',
  info: 'ℹ️',
  erreur: '⚠️'
}
</script>

<template>
  <!-- aria-live : les lecteurs d'écran annoncent les nouveaux messages -->
  <div class="zone" role="status" aria-live="polite">
    <div v-for="n in notifications" :key="n.id" class="toast" :class="n.type">
      <span class="icone">{{ icones[n.type] }}</span>
      <span class="texte">{{ n.texte }}</span>
      <button class="fermer" title="Fermer" @click="emit('fermer', n.id)">✕</button>
    </div>
  </div>
</template>

<style scoped>
.zone {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 90;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: min(360px, calc(100vw - 32px));
  pointer-events: none; /* la zone vide ne bloque pas les clics */
}

.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 10px;
  border-left: 4px solid;
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.18);
  font-size: 0.9rem;
  pointer-events: auto;
  animation: entree 0.25s ease-out;
}

.toast.succes { border-color: var(--success); }
.toast.info { border-color: var(--primary); }
.toast.erreur { border-color: var(--danger); }

.texte {
  flex: 1;
}

.fermer {
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
}

/* Glisse depuis la droite (sans jouer sur l'opacité : le message reste toujours visible) */
@keyframes entree {
  from { transform: translateX(30px); }
  to { transform: translateX(0); }
}

@media (prefers-reduced-motion: reduce) {
  .toast {
    animation: none;
  }
}

@media (max-width: 600px) {
  .zone {
    right: 16px;
    bottom: 16px;
  }
}
</style>
