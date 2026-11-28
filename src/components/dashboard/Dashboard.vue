<script setup>
import { ref, computed, inject } from 'vue'
import StudentStats from '../etudiants/StudentStats.vue'
import Panel from '../commun/Panel.vue'
import { creneaux } from '../../data/donneesInitiales.js'
import { formaterDate } from '../../data/stockage.js'

// Prop : la liste des étudiants (envoyée par App.vue)
const props = defineProps({
  etudiants: Array
})

// Événement pour demander à App.vue d'afficher une autre vue
const emit = defineEmits(['changer-vue'])

// Utilisateur, rôle et données partagées (fournis par App.vue)
const utilisateur = inject('utilisateur')
const estAdmin = inject('estAdmin')
const { cours, absences, seances, annonces } = inject('donnees')

// Variables réactives (TP2)
const afficherMessage = ref(true)
const afficherAnnonces = ref(true)

// Les 3 derniers étudiants ajoutés (computed : recalculé automatiquement)
const derniersEtudiants = computed(() => props.etudiants.slice(-3).reverse())

// Les 3 annonces les plus récentes
const dernieresAnnonces = computed(() =>
  [...annonces.value].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 3)
)

// Séances d'aujourd'hui (tous niveaux), dans l'ordre des créneaux
const nomsJours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const jourActuel = nomsJours[new Date().getDay()]

const seancesDuJour = computed(() =>
  seances.value
    .filter((s) => s.jour === jourActuel)
    .map((s) => ({ ...s, cours: cours.value.find((c) => c.id === s.coursId) }))
    .filter((s) => s.cours)
    .sort((a, b) => a.creneau - b.creneau)
)

const absencesNonJustifiees = computed(() => absences.value.filter((a) => !a.justifiee).length)

// Petits raccourcis vers les autres modules
const raccourcis = computed(() => [
  { vue: 'cours', icone: '📚', valeur: cours.value.length, libelle: 'cours' },
  { vue: 'absences', icone: '📅', valeur: absencesNonJustifiees.value, libelle: 'absences non justifiées' },
  { vue: 'emploi', icone: '🕒', valeur: seancesDuJour.value.length, libelle: "séances aujourd'hui" },
  { vue: 'annonces', icone: '📢', valeur: annonces.value.length, libelle: 'annonces' }
])

const classeType = (type) => {
  if (type === 'Examens') return 'badge-danger'
  if (type === 'Projet') return 'badge-info'
  if (type === 'Événement') return 'badge-succes'
  return 'badge-alerte'
}
</script>

<template>
  <section>
    <!-- Bannière d'accueil : v-if la retire complètement du DOM -->
    <div v-if="afficherMessage" class="banniere">
      <div>
        <h1>Bonjour {{ utilisateur.nom }} 👋</h1>
        <p>Étudiants, cours, notes, absences, emploi du temps et annonces : tout est au même endroit.</p>
      </div>
      <div class="banniere-actions">
        <button class="btn btn-blanc" @click="emit('changer-vue', 'etudiants')">
          {{ estAdmin ? 'Gérer les étudiants' : 'Voir les étudiants' }}
        </button>
        <button class="btn-fermer" title="Fermer" @click="afficherMessage = false">✕</button>
      </div>
    </div>

    <StudentStats />

    <div class="raccourcis">
      <button v-for="r in raccourcis" :key="r.vue" class="raccourci" @click="emit('changer-vue', r.vue)">
        <span class="raccourci-icone">{{ r.icone }}</span>
        <strong>{{ r.valeur }}</strong>
        <span>{{ r.libelle }}</span>
      </button>
    </div>

    <div class="grille">
      <!-- Derniers étudiants : Panel avec le slot "titre" + le slot par défaut -->
      <Panel>
        <template #titre>Derniers étudiants ajoutés</template>
        <p v-if="derniersEtudiants.length === 0" class="vide">Aucun étudiant pour le moment.</p>
        <ul v-else class="liste">
          <li v-for="etudiant in derniersEtudiants" :key="etudiant.id">
            <span class="avatar">{{ etudiant.nom.charAt(0) }}</span>
            <div class="liste-info">
              <strong>{{ etudiant.nom }}</strong>
              <small>{{ etudiant.niveau }} · {{ etudiant.specialite }}</small>
            </div>
            <span v-if="etudiant.moyenne >= 10" class="badge badge-succes">{{ etudiant.moyenne }}</span>
            <span v-else class="badge badge-danger">{{ etudiant.moyenne }}</span>
          </li>
        </ul>
      </Panel>

      <!-- Annonces : Panel avec les slots "titre" et "actions" -->
      <Panel>
        <template #titre>📢 Annonces</template>
        <template #actions>
          <button class="btn btn-secondaire" @click="afficherAnnonces = !afficherAnnonces">
            {{ afficherAnnonces ? 'Masquer' : 'Afficher' }}
          </button>
        </template>

        <!-- v-show garde l'élément dans le DOM et le cache en CSS -->
        <ul v-show="afficherAnnonces" class="liste">
          <li v-for="annonce in dernieresAnnonces" :key="annonce.id">
            <span class="badge badge-type" :class="classeType(annonce.type)">{{ annonce.type }}</span>
            <div class="liste-info">
              <strong>{{ annonce.titre }}</strong>
              <small>{{ formaterDate(annonce.date) }}</small>
            </div>
          </li>
        </ul>
      </Panel>

      <!-- Séances du jour -->
      <Panel class="pleine-largeur">
        <template #titre>🕒 Aujourd'hui ({{ jourActuel }})</template>

        <p v-if="seancesDuJour.length === 0" class="vide">Aucune séance aujourd'hui.</p>
        <ul v-else class="journee">
          <li v-for="s in seancesDuJour" :key="s.id">
            <span class="heure">{{ creneaux[s.creneau] }}</span>
            <div class="liste-info">
              <strong>{{ s.cours.nom }}</strong>
              <small>{{ s.cours.niveau }} · {{ s.type }} · {{ s.salle }} · {{ s.cours.enseignant }}</small>
            </div>
          </li>
        </ul>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
.banniere {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  padding: 24px 28px;
  margin-bottom: 24px;
  border-radius: 14px;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #ffffff;
}

.banniere h1 {
  font-size: 1.5rem;
  margin-bottom: 6px;
}

.banniere p {
  opacity: 0.9;
}

.banniere-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn-blanc {
  background: #ffffff;
  color: #2563eb;
  white-space: nowrap;
}

.btn-fermer {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  border: none;
  border-radius: 50%;
  width: 32px;
  height: 32px;
  cursor: pointer;
}

.grille {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.liste {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.liste li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--border);
}

.liste li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.liste-info {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.liste-info small {
  color: var(--muted);
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 700;
}

.badge-type {
  min-width: 96px;
  text-align: center;
}

.vide {
  color: var(--muted);
}

.raccourcis {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 12px;
  margin-bottom: 24px;
}

.raccourci {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text);
  font-size: 0.88rem;
  text-align: left;
  cursor: pointer;
}

.raccourci:hover {
  border-color: var(--primary);
}

.raccourci strong {
  font-size: 1.2rem;
  font-variant-numeric: tabular-nums;
}

.raccourci span:last-child {
  color: var(--muted);
}

.raccourci-icone {
  font-size: 1.2rem;
}

.pleine-largeur {
  grid-column: 1 / -1;
}

.journee {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 12px;
}

.journee li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg);
}

.heure {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--primary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1100px) {
  .grille {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .banniere {
    flex-direction: column-reverse;
  }
}
</style>
