<script setup>
import { computed, inject } from 'vue'

// Prop : la vue actuellement affichée (envoyée par App.vue)
defineProps({
  vueActive: String
})

// Événement envoyé au parent quand on clique sur un lien
const emit = defineEmits(['changer-vue'])

// Rôle de l'utilisateur connecté (fourni par App.vue)
const estAdmin = inject('estAdmin')

// Menu de l'administrateur : toute la gestion
const modulesAdmin = [
  { id: 'dashboard', label: 'Tableau de bord', icone: '📊' },
  { id: 'etudiants', label: 'Étudiants', icone: '🎓' },
  { id: 'cours', label: 'Cours', icone: '📚' },
  { id: 'notes', label: 'Notes', icone: '📝' },
  { id: 'absences', label: 'Absences', icone: '📅' },
  { id: 'emploi', label: 'Emploi du temps', icone: '🕒' },
  { id: 'annonces', label: 'Annonces', icone: '📢' }
]

// Menu de l'étudiant : uniquement ses propres informations
// (les mêmes pages, qui s'affichent en mode personnel)
const modulesEtudiant = [
  { id: 'dashboard', label: 'Mon espace', icone: '🏠' },
  { id: 'notes', label: 'Mes notes', icone: '📝' },
  { id: 'absences', label: 'Mes absences', icone: '📅' },
  { id: 'emploi', label: 'Mon emploi du temps', icone: '🕒' },
  { id: 'cours', label: 'Cours', icone: '📚' },
  { id: 'annonces', label: 'Annonces', icone: '📢' }
]

// Sections du menu selon le rôle (computed : change à la connexion)
const sections = computed(() => {
  const liste = [{ titre: 'Menu', liens: estAdmin.value ? modulesAdmin : modulesEtudiant }]
  if (estAdmin.value) {
    liste.push({ titre: 'Administration', liens: [{ id: 'utilisateurs', label: 'Utilisateurs', icone: '👤' }] })
  }
  liste.push({ titre: 'Compte', liens: [{ id: 'profil', label: 'Mon profil', icone: '⚙️' }] })
  return liste
})
</script>

<template>
  <aside class="sidebar">
    <div class="logo">
      <span class="logo-icone">🎓</span>
      <span class="logo-texte">StudentHub</span>
    </div>

    <nav class="menu">
      <!-- <template v-for> répète plusieurs éléments sans ajouter de balise -->
      <template v-for="section in sections" :key="section.titre">
        <p class="menu-section">{{ section.titre }}</p>
        <button
          v-for="lien in section.liens"
          :key="lien.id"
          class="menu-lien"
          :class="{ actif: lien.id === vueActive }"
          @click="emit('changer-vue', lien.id)"
        >
          <span>{{ lien.icone }}</span>
          <span>{{ lien.label }}</span>
        </button>
      </template>
    </nav>
  </aside>
</template>

<style scoped>
.sidebar {
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  padding: 20px 14px;
  min-height: 100vh;
  position: sticky;
  top: 0;
  align-self: start;
  max-height: 100vh;
  overflow-y: auto;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 10px 18px;
}

.logo-icone {
  font-size: 1.6rem;
}

.logo-texte {
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.menu-section {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  padding: 14px 10px 6px;
}

.menu-lien {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 9px 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--sidebar-text);
  font-size: 0.95rem;
  text-align: left;
  cursor: pointer;
}

.menu-lien:hover {
  background: rgba(255, 255, 255, 0.06);
}

.menu-lien.actif {
  background: var(--primary);
  color: #ffffff;
  font-weight: 600;
}

/* Tablette et mobile : la sidebar devient une barre horizontale en haut */
@media (max-width: 900px) {
  .sidebar {
    min-height: auto;
    max-height: none;
    position: static;
    padding: 12px 16px;
  }

  .logo {
    padding: 0 0 10px;
  }

  .menu {
    flex-direction: row;
    overflow-x: auto;
    padding-bottom: 4px;
  }

  .menu-section {
    display: none;
  }

  .menu-lien {
    width: auto;
    white-space: nowrap;
  }
}
</style>
