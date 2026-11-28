<script setup>
import ThemeSelector from './ThemeSelector.vue'
import { libellesRoles } from '../../data/utilisateurs.js'

// Props reçues du parent (App.vue)
defineProps({
  titre: String,
  enLigne: Boolean, // état du réseau, géré dans App.vue avec onMounted (TP4)
  utilisateur: Object // { nom, email, role } de la personne connectée
})

// Le Header ne déconnecte pas lui-même : il prévient App.vue
const emit = defineEmits(['deconnexion'])
</script>

<template>
  <header class="header">
    <div>
      <h2 class="header-titre">{{ titre }}</h2>
      <p class="header-sous-titre">Plateforme de gestion universitaire</p>
    </div>

    <div class="header-actions">
      <span v-if="enLigne" class="reseau reseau-on">● En ligne</span>
      <span v-else class="reseau reseau-off">● Hors ligne</span>

      <ThemeSelector />

      <div class="utilisateur">
        <span class="avatar">{{ utilisateur.nom.charAt(0) }}</span>
        <div class="identite">
          <strong>{{ utilisateur.nom }}</strong>
          <!-- Le badge change selon le rôle -->
          <span v-if="utilisateur.role === 'admin'" class="role role-admin">{{ libellesRoles.admin }}</span>
          <span v-else class="role role-etudiant">{{ libellesRoles[utilisateur.role] }}</span>
        </div>

        <button class="btn btn-secondaire" @click="emit('deconnexion')">Déconnexion</button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 16px 28px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
}

.header-titre {
  font-size: 1.25rem;
  color: var(--primary);
}

.header-sous-titre {
  font-size: 0.85rem;
  color: var(--muted);
}

.header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.utilisateur {
  display: flex;
  align-items: center;
  gap: 10px;
}

.reseau {
  font-size: 0.8rem;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 999px;
}

.reseau-on {
  background: var(--success-soft);
  color: var(--success);
}

.reseau-off {
  background: var(--danger-soft);
  color: var(--danger);
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--primary);
  color: #ffffff;
  font-weight: 700;
}

.identite {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
  font-size: 0.88rem;
}

.role {
  font-size: 0.75rem;
  font-weight: 600;
}

.role-admin {
  color: var(--primary);
}

.role-etudiant {
  color: var(--warning);
}
</style>
