<script setup>
import { ref, reactive, computed, inject, watch } from 'vue'
import Panel from '../commun/Panel.vue'
import { aujourdhui, formaterDate } from '../../data/stockage.js'

// Données et actions partagées par App.vue (provide / inject)
const { etudiants, cours, absences } = inject('donnees')
const actions = inject('actions')
const confirmer = inject('confirmer')
const estAdmin = inject('estAdmin')
const etudiantConnecte = inject('etudiantConnecte') // côté étudiant : sa propre fiche

// Absences visibles : toutes pour l'admin, seulement les siennes pour l'étudiant
const absencesVisibles = computed(() => {
  if (estAdmin.value) return absences.value
  if (!etudiantConnecte.value) return []
  return absences.value.filter((a) => a.etudiantId === etudiantConnecte.value.id)
})

// Seuil d'avertissement : à partir de 3 absences non justifiées
const SEUIL_AVERTISSEMENT = 3

// ---------- Formulaire (admin) ----------
const formulaire = reactive({
  etudiantId: etudiants.value.length > 0 ? etudiants.value[0].id : null,
  coursId: null,
  date: aujourdhui(),
  justifiee: false
})
const erreur = ref('')

// Les cours proposés dépendent du niveau de l'étudiant choisi
const coursDisponibles = computed(() => {
  const etudiant = etudiants.value.find((e) => e.id === formulaire.etudiantId)
  return etudiant ? cours.value.filter((c) => c.niveau === etudiant.niveau) : []
})

// Quand on change d'étudiant, on présélectionne son premier cours
watch(coursDisponibles, (liste) => {
  formulaire.coursId = liste.length > 0 ? liste[0].id : null
}, { immediate: true })

const ajouter = () => {
  if (!formulaire.etudiantId || !formulaire.coursId || !formulaire.date) {
    erreur.value = "Choisissez un étudiant, un cours et une date."
    return
  }
  const doublon = absences.value.some((a) =>
    a.etudiantId === formulaire.etudiantId && a.coursId === formulaire.coursId && a.date === formulaire.date
  )
  if (doublon) {
    erreur.value = 'Cette absence est déjà enregistrée.'
    return
  }

  actions.ajouterAbsence({
    etudiantId: formulaire.etudiantId,
    coursId: formulaire.coursId,
    date: formulaire.date,
    justifiee: formulaire.justifiee
  })
  formulaire.justifiee = false
  erreur.value = ''
}

// ---------- Liste et filtres ----------
const filtreEtudiant = ref('tous')
const filtreStatut = ref('tous')

const nomEtudiant = (id) => {
  const e = etudiants.value.find((x) => x.id === id)
  return e ? e.nom : 'Étudiant supprimé'
}

const nomCours = (id) => {
  const c = cours.value.find((x) => x.id === id)
  return c ? c.nom : 'Cours supprimé'
}

const absencesFiltrees = computed(() =>
  absencesVisibles.value
    .filter((a) =>
      (filtreEtudiant.value === 'tous' || a.etudiantId === filtreEtudiant.value) &&
      (filtreStatut.value === 'tous' ||
        (filtreStatut.value === 'justifiees' && a.justifiee) ||
        (filtreStatut.value === 'non-justifiees' && !a.justifiee))
    )
    .sort((a, b) => b.date.localeCompare(a.date)) // les plus récentes d'abord
)

// ---------- Statistiques ----------
const totalNonJustifiees = computed(() => absencesVisibles.value.filter((a) => !a.justifiee).length)

// Récapitulatif par étudiant (seulement ceux qui ont au moins une absence)
const recapitulatif = computed(() =>
  etudiants.value
    .map((e) => {
      const siennes = absences.value.filter((a) => a.etudiantId === e.id)
      const nonJustifiees = siennes.filter((a) => !a.justifiee).length
      return { etudiant: e, total: siennes.length, nonJustifiees }
    })
    .filter((ligne) => ligne.total > 0)
    .sort((a, b) => b.nonJustifiees - a.nonJustifiees)
)

const supprimer = (absence) => {
  confirmer({
    titre: 'Supprimer cette absence ?',
    message: `${nomEtudiant(absence.etudiantId)} · ${nomCours(absence.coursId)} · ${formaterDate(absence.date)}`,
    texteBouton: 'Supprimer',
    action: () => actions.supprimerAbsence(absence.id)
  })
}
</script>

<template>
  <section>
    <h1 class="page-titre">{{ estAdmin ? 'Absences' : 'Mes absences' }}</h1>
    <p class="page-sous-titre">
      Suivi de l'assiduité · avertissement à partir de {{ SEUIL_AVERTISSEMENT }} absences non justifiées.
    </p>

    <!-- Étudiant dont le compte n'est pas encore lié -->
    <Panel v-if="!estAdmin && !etudiantConnecte">
      <template #titre>⏳ Compte en attente de validation</template>
      <p class="vide">Votre compte n'est pas encore relié à votre fiche étudiant. Contactez la scolarité.</p>
    </Panel>

    <template v-else>
      <div class="indicateurs">
        <div class="card indicateur"><span>Total</span><strong>{{ absencesVisibles.length }}</strong></div>
        <div class="card indicateur"><span>Non justifiées</span><strong class="rouge">{{ totalNonJustifiees }}</strong></div>
        <div class="card indicateur"><span>Justifiées</span><strong class="vert">{{ absencesVisibles.length - totalNonJustifiees }}</strong></div>
        <div v-if="estAdmin" class="card indicateur"><span>Étudiants concernés</span><strong>{{ recapitulatif.length }}</strong></div>
        <div v-else class="card indicateur">
          <span>Situation</span>
          <strong>
            <span v-if="totalNonJustifiees >= SEUIL_AVERTISSEMENT" class="badge badge-danger">⚠️ Avertissement</span>
            <span v-else-if="totalNonJustifiees > 0" class="badge badge-alerte">À surveiller</span>
            <span v-else class="badge badge-succes">En règle</span>
          </strong>
        </div>
      </div>

      <div class="grille-page" :class="{ pleine: !estAdmin }">
        <div v-if="estAdmin" class="pile">
          <Panel>
            <template #titre>➕ Signaler une absence</template>

            <form class="formulaire" @submit.prevent="ajouter">
              <label>
                Étudiant
                <select v-model="formulaire.etudiantId" class="champ">
                  <option v-for="e in etudiants" :key="e.id" :value="e.id">{{ e.nom }} ({{ e.niveau }})</option>
                </select>
              </label>

              <label>
                Cours
                <select v-model="formulaire.coursId" class="champ">
                  <option v-for="c in coursDisponibles" :key="c.id" :value="c.id">{{ c.nom }}</option>
                </select>
              </label>

              <label>
                Date
                <input v-model="formulaire.date" type="date" class="champ">
              </label>

              <label class="case">
                <input v-model="formulaire.justifiee" type="checkbox">
                Absence justifiée (certificat, convocation…)
              </label>

              <p v-if="erreur" class="message message-erreur">{{ erreur }}</p>

              <button type="submit" class="btn btn-primaire">Enregistrer l'absence</button>
            </form>
          </Panel>
        </div>

        <div class="pile">
          <Panel>
            <template #titre>📅 Registre des absences</template>

            <div class="filtres-ligne">
              <select v-if="estAdmin" v-model="filtreEtudiant" class="champ" aria-label="Filtrer par étudiant">
                <option value="tous">Tous les étudiants</option>
                <option v-for="e in etudiants" :key="e.id" :value="e.id">{{ e.nom }}</option>
              </select>
              <select v-model="filtreStatut" class="champ" aria-label="Filtrer par statut">
                <option value="tous">Toutes</option>
                <option value="non-justifiees">Non justifiées</option>
                <option value="justifiees">Justifiées</option>
              </select>
            </div>

            <p v-if="absencesFiltrees.length === 0" class="vide">Aucune absence.</p>

            <div v-else class="table-conteneur">
              <table class="tableau">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th v-if="estAdmin">Étudiant</th>
                    <th>Cours</th>
                    <th>Statut</th>
                    <th v-if="estAdmin">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="a in absencesFiltrees" :key="a.id">
                    <td>{{ formaterDate(a.date) }}</td>
                    <td v-if="estAdmin"><strong>{{ nomEtudiant(a.etudiantId) }}</strong></td>
                    <td>{{ nomCours(a.coursId) }}</td>
                    <td>
                      <span v-if="a.justifiee" class="badge badge-succes">Justifiée</span>
                      <span v-else class="badge badge-danger">Non justifiée</span>
                    </td>
                    <td v-if="estAdmin" class="actions">
                      <button class="btn btn-secondaire" @click="actions.basculerJustification(a.id)">
                        {{ a.justifiee ? 'Annuler justif.' : 'Justifier' }}
                      </button>
                      <button class="btn btn-danger" @click="supprimer(a)">Supprimer</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>

          <Panel v-if="estAdmin">
            <template #titre>📊 Récapitulatif par étudiant</template>

            <p v-if="recapitulatif.length === 0" class="vide">Aucun étudiant absent. 👏</p>

            <div v-else class="table-conteneur">
              <table class="tableau">
                <thead>
                  <tr>
                    <th>Étudiant</th>
                    <th>Total</th>
                    <th>Non justifiées</th>
                    <th>Situation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ligne in recapitulatif" :key="ligne.etudiant.id">
                    <td><strong>{{ ligne.etudiant.nom }}</strong></td>
                    <td>{{ ligne.total }}</td>
                    <td>{{ ligne.nonJustifiees }}</td>
                    <td>
                      <span v-if="ligne.nonJustifiees >= SEUIL_AVERTISSEMENT" class="badge badge-danger">⚠️ Avertissement</span>
                      <span v-else-if="ligne.nonJustifiees > 0" class="badge badge-alerte">À surveiller</span>
                      <span v-else class="badge badge-succes">En règle</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Panel>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.indicateurs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.indicateur {
  display: flex;
  flex-direction: column;
  padding: 16px 20px;
}

.indicateur span {
  color: var(--muted);
  font-size: 0.85rem;
}

.indicateur strong {
  font-size: 1.6rem;
  font-variant-numeric: tabular-nums;
}

.rouge {
  color: var(--danger);
}

.vert {
  color: var(--success);
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
