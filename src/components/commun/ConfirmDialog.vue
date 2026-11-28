<script setup>
import { onMounted, onUnmounted } from 'vue'

// Fenêtre de confirmation (remplace le confirm() du navigateur)
defineProps({
  titre: String,
  message: String,
  texteBouton: {
    type: String,
    default: 'Confirmer'
  },
  danger: {
    type: Boolean,
    default: true // bouton rouge pour les suppressions
  }
})

const emit = defineEmits(['confirmer', 'annuler'])

// Directive locale (TP4) : le focus va sur "Annuler", le choix le plus sûr
const vFocus = {
  mounted(el) {
    el.focus()
  }
}

// Touche Échap = Annuler (écouteur ajouté et retiré avec le cycle de vie – TP4)
const surTouche = (evenement) => {
  if (evenement.key === 'Escape') emit('annuler')
}

onMounted(() => {
  window.addEventListener('keydown', surTouche)
})

onUnmounted(() => {
  window.removeEventListener('keydown', surTouche)
})
</script>

<template>
  <!-- @click.self : on ferme seulement si on clique sur le fond, pas dans la fenêtre -->
  <div class="fond" @click.self="emit('annuler')">
    <div class="dialogue" role="dialog" aria-modal="true" aria-labelledby="dialogue-titre">
      <div class="icone" :class="{ danger }">{{ danger ? '⚠️' : '❓' }}</div>
      <h2 id="dialogue-titre">{{ titre }}</h2>
      <p>{{ message }}</p>

      <div class="boutons">
        <button v-focus class="btn btn-secondaire" @click="emit('annuler')">Annuler</button>
        <button class="btn" :class="danger ? 'btn-rouge' : 'btn-primaire'" @click="emit('confirmer')">
          {{ texteBouton }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fond {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(15, 23, 42, 0.55);
}

.dialogue {
  width: 100%;
  max-width: 420px;
  padding: 28px 24px 22px;
  border-radius: 14px;
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  text-align: center;
  animation: montee 0.2s ease-out;
}

.icone {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 52px;
  height: 52px;
  margin-bottom: 12px;
  border-radius: 50%;
  background: var(--primary-soft);
  font-size: 1.4rem;
}

.icone.danger {
  background: var(--danger-soft);
}

h2 {
  font-size: 1.15rem;
  margin-bottom: 8px;
}

p {
  color: var(--muted);
  font-size: 0.92rem;
  margin-bottom: 22px;
}

.boutons {
  display: flex;
  gap: 10px;
}

.boutons .btn {
  flex: 1;
}

.btn-rouge {
  background: #dc2626;
  color: #ffffff;
}

.btn-rouge:hover {
  background: #b91c1c;
}

/* Petite montée à l'ouverture (sans jouer sur l'opacité : la fenêtre reste toujours visible) */
@keyframes montee {
  from { transform: translateY(12px); }
  to { transform: translateY(0); }
}

@media (prefers-reduced-motion: reduce) {
  .dialogue {
    animation: none;
  }
}
</style>
