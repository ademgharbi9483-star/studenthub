<script setup>
import { ref, computed, inject } from 'vue'
import Panel from '../commun/Panel.vue'
import ReleveNotes from '../espace/ReleveNotes.vue'
import { mention, noteFinale, epreuvesDuCours, ponderationsDe } from '../../data/resultats.js'

// Données et actions partagées par App.vue (provide / inject)
const { cours, etudiants, notes } = inject('donnees')
const actions = inject('actions')
const estAdmin = inject('estAdmin')
const etudiantConnecte = inject('etudiantConnecte') // côté étudiant : sa propre fiche

// Cours choisi dans la liste déroulante (v-model)
const coursChoisiId = ref(cours.value.length > 0 ? cours.value[0].id : null)
const message = ref('')

const coursChoisi = computed(() => cours.value.find((c) => c.id === coursChoisiId.value) || null)

// Épreuves de ce cours (DS, TP, Examen) et leurs pourcentages
const epreuves = computed(() => epreuvesDuCours(coursChoisi.value))
const ponderations = computed(() => ponderationsDe(coursChoisi.value))

// Les étudiants inscrits = ceux du même niveau que le cours
// Pour chacun : ses notes de DS / TP / Examen et sa note finale (calculée)
const lignes = computed(() => {
  if (!coursChoisi.value) return []
  return etudiants.value
    .filter((e) => e.niveau === coursChoisi.value.niveau)
    .map((e) => {
      const note = notes.value.find((n) => n.etudiantId === e.id && n.coursId === coursChoisi.value.id)
      return {
        etudiant: e,
        ds: note ? note.ds : null,
        tp: note ? note.tp : null,
        examen: note ? note.examen : null,
        finale: noteFinale(note, coursChoisi.value)
      }
    })
})

// Statistiques de la matière, calculées sur les notes finales (valeurs dérivées)
const notesSaisies = computed(() => lignes.value.filter((l) => l.finale !== null).map((l) => l.finale))

const stats = computed(() => {
  const liste = notesSaisies.value
  if (liste.length === 0) return null
  const somme = liste.reduce((total, n) => total + n, 0)
  return {
    moyenne: (somme / liste.length).toFixed(2),
    min: Math.min(...liste),
    max: Math.max(...liste),
    reussite: Math.round((liste.filter((n) => n >= 10).length / liste.length) * 100)
  }
})

// Enregistrement d'une note (DS, TP ou Examen) quand l'admin quitte le champ (événement change)
const enregistrer = (ligne, epreuve, evenement) => {
  const texte = evenement.target.value.trim()
  message.value = ''

  if (texte === '') {
    actions.enregistrerNote(ligne.etudiant.id, coursChoisi.value.id, epreuve.cle, null) // efface la note
    return
  }

  const valeur = Number(texte.replace(',', '.'))
  if (Number.isNaN(valeur) || valeur < 0 || valeur > 20) {
    message.value = `Note de ${epreuve.libelle} invalide pour ${ligne.etudiant.nom} : elle doit être entre 0 et 20.`
    evenement.target.value = ligne[epreuve.cle] === null ? '' : ligne[epreuve.cle] // on remet l'ancienne valeur
    return
  }

  actions.enregistrerNote(ligne.etudiant.id, coursChoisi.value.id, epreuve.cle, valeur)
}

// Classement général : tous les étudiants triés par moyenne (calculée dans App.vue)
const classement = computed(() =>
  [...etudiants.value].sort((a, b) => b.moyenne - a.moyenne)
)
</script>

<template>
  <section>
    <h1 class="page-titre">{{ estAdmin ? 'Notes et résultats' : 'Mes notes' }}</h1>
    <p v-if="estAdmin" class="page-sous-titre">Choisissez une matière puis saisissez les notes de DS, TP et examen (sur 20). La note finale se calcule toute seule. Laissez vide pour effacer une note.</p>
    <p v-else class="page-sous-titre">Votre relevé de notes. Seuls vos résultats sont visibles.</p>

    <!-- Étudiant : uniquement son relevé -->
    <template v-if="!estAdmin">
      <Panel v-if="etudiantConnecte">
        <template #titre>📝 Relevé de notes · {{ etudiantConnecte.nom }} ({{ etudiantConnecte.niveau }})</template>
        <ReleveNotes :etudiant="etudiantConnecte" />
      </Panel>
      <Panel v-else>
        <template #titre>⏳ Compte en attente de validation</template>
        <p class="vide">Votre compte n'est pas encore relié à votre fiche étudiant. Contactez la scolarité.</p>
      </Panel>
    </template>

    <!-- Administrateur : saisie et classement -->
    <div v-else class="pile">
      <Panel>
        <template #titre>📝 Notes par matière</template>
        <template #actions>
          <select v-model="coursChoisiId" class="champ choix-cours" aria-label="Choisir une matière">
            <option v-for="c in cours" :key="c.id" :value="c.id">{{ c.niveau }} · {{ c.nom }}</option>
          </select>
        </template>

        <p v-if="!coursChoisi" class="vide">Aucun cours disponible. Ajoutez d'abord un cours.</p>

        <template v-else>
          <div class="resume">
            <div><span>Enseignant</span><strong>{{ coursChoisi.enseignant }}</strong></div>
            <div><span>Coefficient</span><strong>{{ coursChoisi.coefficient }}</strong></div>
            <div>
              <span>Calcul de la note finale</span>
              <strong>
                <template v-for="(e, index) in epreuves" :key="e.cle">{{ index > 0 ? ' + ' : '' }}{{ e.libelle }} {{ ponderations[e.cle] }} %</template>
              </strong>
            </div>
            <div><span>Notes finales</span><strong>{{ notesSaisies.length }} / {{ lignes.length }}</strong></div>
            <div><span>Moyenne</span><strong>{{ stats ? stats.moyenne : '—' }}</strong></div>
            <div><span>Min / Max</span><strong>{{ stats ? `${stats.min} / ${stats.max}` : '—' }}</strong></div>
            <div><span>Réussite</span><strong>{{ stats ? `${stats.reussite} %` : '—' }}</strong></div>
          </div>

          <p v-if="message" class="message message-erreur">{{ message }}</p>

          <p v-if="lignes.length === 0" class="vide">Aucun étudiant inscrit en {{ coursChoisi.niveau }}.</p>

          <div v-else class="table-conteneur">
            <table class="tableau">
              <thead>
                <tr>
                  <th>Étudiant</th>
                  <!-- Une colonne par épreuve du cours (pas de colonne TP si le cours n'a pas de TP) -->
                  <th v-for="e in epreuves" :key="e.cle">{{ e.libelle }} <small>({{ ponderations[e.cle] }} %)</small></th>
                  <th>Note finale</th>
                  <th>Mention</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ligne in lignes" :key="ligne.etudiant.id">
                  <td><strong>{{ ligne.etudiant.nom }}</strong></td>
                  <td v-for="e in epreuves" :key="e.cle">
                    <!-- :key force Vue à recréer le champ quand on change de matière -->
                    <input
                      :key="`${coursChoisi.id}-${ligne.etudiant.id}-${e.cle}`"
                      :value="ligne[e.cle] === null ? '' : ligne[e.cle]"
                      class="champ champ-note"
                      inputmode="decimal"
                      placeholder="—"
                      :aria-label="`${e.libelle} de ${ligne.etudiant.nom}`"
                      @change="enregistrer(ligne, e, $event)"
                    >
                  </td>
                  <td>
                    <strong v-if="ligne.finale !== null" class="finale">{{ ligne.finale }}</strong>
                    <span v-else class="non-saisie">—</span>
                  </td>
                  <td>
                    <span v-if="ligne.finale !== null" class="badge" :class="mention(ligne.finale).classe">
                      {{ mention(ligne.finale).texte }}
                    </span>
                    <span v-else class="non-saisie">En attente</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>
      </Panel>

      <Panel>
        <template #titre>🏆 Classement général</template>

        <div class="table-conteneur">
          <table class="tableau">
            <thead>
              <tr>
                <th>Rang</th>
                <th>Étudiant</th>
                <th>Niveau</th>
                <th>Moyenne</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(e, index) in classement" :key="e.id">
                <td><span class="rang">{{ index + 1 }}</span></td>
                <td><strong>{{ e.nom }}</strong></td>
                <td>{{ e.niveau }}</td>
                <td><strong>{{ e.moyenne }}</strong> / 20</td>
                <td>
                  <span v-if="e.moyenne >= 10" class="badge badge-succes">Admis</span>
                  <span v-else class="badge badge-danger">Ajourné</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
.choix-cours {
  width: auto;
  max-width: 100%;
  min-width: 260px;
}

.resume {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 10px;
  margin-bottom: 16px;
}

.resume div {
  display: flex;
  flex-direction: column;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg);
}

.resume span {
  font-size: 0.75rem;
  color: var(--muted);
}

.resume strong {
  font-variant-numeric: tabular-nums;
}

.champ-note {
  width: 80px;
  padding: 6px 10px;
  font-variant-numeric: tabular-nums;
}

th small {
  font-weight: 400;
  text-transform: none;
  letter-spacing: 0;
}

.finale {
  font-size: 1.05rem;
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.non-saisie {
  color: var(--muted);
  font-size: 0.85rem;
}

.rang {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 700;
  font-size: 0.85rem;
}

@media (max-width: 600px) {
  .choix-cours {
    min-width: 0;
    width: 100%;
  }
}
</style>
