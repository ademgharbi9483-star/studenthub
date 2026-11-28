<script setup>
import { ref, computed } from 'vue'
import Panel from '../commun/Panel.vue'
import StudentItem from './StudentItem.vue'
import { niveaux } from '../../data/donneesInitiales.js'

// Prop : le tableau des étudiants (envoyé par App.vue)
const props = defineProps({
  etudiants: Array
})

// On fait remonter les actions vers App.vue
const emit = defineEmits(['supprimer-etudiant', 'selectionner-etudiant', 'modifier-etudiant'])

// Recherche et filtres liés avec v-model
const recherche = ref('')
const filtreNiveau = ref('tous')
const filtreStatut = ref('tous')

// Liste filtrée (TP4 – valeurs dérivées) :
// recalculée automatiquement quand recherche, un filtre ou etudiants change
const etudiantsFiltres = computed(() => {
  const texte = recherche.value.toLowerCase()

  return props.etudiants.filter((e) => {
    const correspondTexte =
      e.nom.toLowerCase().includes(texte) ||
      e.specialite.toLowerCase().includes(texte)

    const correspondNiveau = filtreNiveau.value === 'tous' || e.niveau === filtreNiveau.value

    const correspondStatut =
      filtreStatut.value === 'tous' ||
      (filtreStatut.value === 'admis' && e.moyenne >= 10) ||
      (filtreStatut.value === 'ajournes' && e.moyenne < 10)

    return correspondTexte && correspondNiveau && correspondStatut
  })
})

const reinitialiserFiltres = () => {
  recherche.value = ''
  filtreNiveau.value = 'tous'
  filtreStatut.value = 'tous'
}
</script>

<template>
  <Panel>
    <template #titre>📋 Liste des étudiants</template>

    <div class="filtres">
      <input v-model="recherche" class="champ recherche" placeholder="🔍 Rechercher (nom, spécialité)…">

      <select v-model="filtreNiveau" class="champ" aria-label="Filtrer par niveau">
        <option value="tous">Tous les niveaux</option>
        <option v-for="n in niveaux" :key="n" :value="n">{{ n }}</option>
      </select>

      <select v-model="filtreStatut" class="champ" aria-label="Filtrer par statut">
        <option value="tous">Tous les statuts</option>
        <option value="admis">Admis</option>
        <option value="ajournes">Ajournés</option>
      </select>
    </div>

    <p v-if="etudiants.length === 0" class="vide">Aucun étudiant.</p>
    <p v-else-if="etudiantsFiltres.length === 0" class="vide">
      Aucun étudiant ne correspond aux filtres.
      <button class="lien" @click="reinitialiserFiltres">Réinitialiser</button>
    </p>

    <div v-else class="table-conteneur">
      <table>
        <thead>
          <tr>
            <th>Nom</th>
            <th>Spécialité</th>
            <th>Niveau</th>
            <th>Moyenne</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <StudentItem
            v-for="etudiant in etudiantsFiltres"
            :key="etudiant.id"
            :etudiant="etudiant"
            @selectionner="emit('selectionner-etudiant', etudiant.id)"
            @modifier="emit('modifier-etudiant', etudiant.id)"
            @supprimer="emit('supprimer-etudiant', etudiant.id)"
          />
        </tbody>
      </table>
    </div>

    <p class="compteur">{{ etudiantsFiltres.length }} étudiant(s) affiché(s) sur {{ etudiants.length }}</p>
  </Panel>
</template>

<style scoped>
.filtres {
  display: grid;
  grid-template-columns: 1fr 170px 170px;
  gap: 10px;
  margin-bottom: 16px;
}

.table-conteneur {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

th {
  text-align: left;
  padding: 10px 14px;
  color: var(--muted);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}

.vide {
  color: var(--muted);
  padding: 20px 0;
  text-align: center;
}

.lien {
  border: none;
  background: none;
  color: var(--primary);
  font-weight: 600;
  cursor: pointer;
  text-decoration: underline;
}

.compteur {
  margin-top: 12px;
  color: var(--muted);
  font-size: 0.82rem;
}

@media (max-width: 700px) {
  .filtres {
    grid-template-columns: 1fr;
  }
}
</style>
