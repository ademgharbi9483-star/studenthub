<script setup>
import { computed, inject } from 'vue'
import Panel from '../commun/Panel.vue'
import ReleveNotes from './ReleveNotes.vue'
import { creneaux } from '../../data/donneesInitiales.js'
import { formaterDate } from '../../data/stockage.js'

// Espace personnel de l'étudiant connecté
const emit = defineEmits(['changer-vue'])

const utilisateur = inject('utilisateur')
const etudiant = inject('etudiantConnecte') // fiche liée au compte (ou null)
const { etudiants, cours, absences, seances, annonces } = inject('donnees')

// ---------- Mes chiffres ----------
const mesCours = computed(() =>
  etudiant.value ? cours.value.filter((c) => c.niveau === etudiant.value.niveau) : []
)

const mesAbsences = computed(() =>
  etudiant.value ? absences.value.filter((a) => a.etudiantId === etudiant.value.id) : []
)

const absencesNonJustifiees = computed(() => mesAbsences.value.filter((a) => !a.justifiee).length)

// Rang dans la promotion (même niveau), sans montrer les moyennes des autres
const rang = computed(() => {
  if (!etudiant.value) return null
  const promotion = etudiants.value
    .filter((e) => e.niveau === etudiant.value.niveau)
    .sort((a, b) => b.moyenne - a.moyenne)
  return { position: promotion.findIndex((e) => e.id === etudiant.value.id) + 1, total: promotion.length }
})

// ---------- Mes séances d'aujourd'hui ----------
const nomsJours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const jourActuel = nomsJours[new Date().getDay()]

const mesSeancesDuJour = computed(() =>
  seances.value
    .filter((s) => s.jour === jourActuel)
    .map((s) => ({ ...s, cours: mesCours.value.find((c) => c.id === s.coursId) }))
    .filter((s) => s.cours) // seulement les cours de mon niveau
    .sort((a, b) => a.creneau - b.creneau)
)

// ---------- Dernières annonces ----------
const dernieresAnnonces = computed(() =>
  [...annonces.value].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 3)
)
</script>

<template>
  <section>
    <div class="banniere">
      <h1>Bonjour {{ utilisateur.nom }} 👋</h1>
      <p v-if="etudiant">{{ etudiant.niveau }} · {{ etudiant.specialite }} · année universitaire en cours</p>
      <p v-else>Bienvenue sur votre espace étudiant.</p>
    </div>

    <!-- Compte pas encore lié à une fiche étudiant -->
    <Panel v-if="!etudiant">
      <template #titre>⏳ Compte en attente de validation</template>
      <p class="attente">
        Votre compte n'est pas encore relié à votre fiche étudiant. La scolarité doit valider votre inscription.
        En attendant, vous pouvez consulter le catalogue des cours et les annonces.
      </p>
      <div class="boutons-attente">
        <button class="btn btn-secondaire" @click="emit('changer-vue', 'cours')">Voir les cours</button>
        <button class="btn btn-secondaire" @click="emit('changer-vue', 'annonces')">Voir les annonces</button>
      </div>
    </Panel>

    <template v-else>
      <!-- Mes indicateurs -->
      <div class="indicateurs">
        <div class="card indicateur">
          <span>Ma moyenne</span>
          <strong :class="etudiant.moyenne >= 10 ? 'vert' : 'rouge'">{{ etudiant.moyenne }} <small>/ 20</small></strong>
        </div>
        <div class="card indicateur">
          <span>Statut</span>
          <strong>
            <span v-if="etudiant.moyenne >= 10" class="badge badge-succes">Admis</span>
            <span v-else class="badge badge-danger">Ajourné</span>
          </strong>
        </div>
        <div class="card indicateur">
          <span>Rang en {{ etudiant.niveau }}</span>
          <strong>{{ rang.position }} <small>/ {{ rang.total }}</small></strong>
        </div>
        <div class="card indicateur">
          <span>Absences non justifiées</span>
          <strong :class="absencesNonJustifiees >= 3 ? 'rouge' : ''">{{ absencesNonJustifiees }}</strong>
        </div>
      </div>

      <div class="grille">
        <Panel class="large">
          <template #titre>📝 Mes notes</template>
          <template #actions>
            <button class="btn btn-secondaire" @click="emit('changer-vue', 'notes')">Relevé complet</button>
          </template>
          <ReleveNotes :etudiant="etudiant" />
        </Panel>

        <Panel>
          <template #titre>🕒 Aujourd'hui ({{ jourActuel }})</template>
          <p v-if="mesSeancesDuJour.length === 0" class="vide">Pas de cours aujourd'hui. 🎉</p>
          <ul v-else class="liste">
            <li v-for="s in mesSeancesDuJour" :key="s.id">
              <span class="heure">{{ creneaux[s.creneau] }}</span>
              <div class="info">
                <strong>{{ s.cours.nom }}</strong>
                <small>{{ s.type }} · {{ s.salle }} · {{ s.cours.enseignant }}</small>
              </div>
            </li>
          </ul>
          <button class="btn btn-secondaire lien-bas" @click="emit('changer-vue', 'emploi')">Mon emploi du temps</button>
        </Panel>

        <Panel>
          <template #titre>📢 Dernières annonces</template>
          <ul class="liste">
            <li v-for="a in dernieresAnnonces" :key="a.id">
              <div class="info">
                <strong>{{ a.titre }}</strong>
                <small>{{ a.type }} · {{ formaterDate(a.date) }}</small>
              </div>
            </li>
          </ul>
          <button class="btn btn-secondaire lien-bas" @click="emit('changer-vue', 'annonces')">Toutes les annonces</button>
        </Panel>
      </div>
    </template>
  </section>
</template>

<style scoped>
.banniere {
  padding: 24px 28px;
  margin-bottom: 24px;
  border-radius: 14px;
  background: linear-gradient(135deg, #0f766e, #2563eb);
  color: #ffffff;
}

.banniere h1 {
  font-size: 1.5rem;
  margin-bottom: 4px;
}

.banniere p {
  opacity: 0.9;
}

.attente {
  color: var(--muted);
  margin-bottom: 14px;
  max-width: 70ch;
}

.boutons-attente {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.indicateurs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.indicateur {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 20px;
}

.indicateur > span {
  color: var(--muted);
  font-size: 0.85rem;
}

.indicateur strong {
  font-size: 1.6rem;
  font-variant-numeric: tabular-nums;
}

.indicateur small {
  font-size: 0.85rem;
  font-weight: 400;
  color: var(--muted);
}

.vert {
  color: var(--success);
}

.rouge {
  color: var(--danger);
}

.grille {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.large {
  grid-column: 1 / -1;
}

.liste {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.liste li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg);
}

.info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.info small {
  color: var(--muted);
}

.heure {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--primary);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.lien-bas {
  margin-top: 14px;
}

@media (max-width: 1100px) {
  .grille {
    grid-template-columns: 1fr;
  }
}
</style>
