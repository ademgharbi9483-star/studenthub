<script setup>
import { computed, inject } from 'vue'
import { mention, noteFinale, ponderationsDe } from '../../data/resultats.js'

// Relevé de notes d'UN étudiant : toutes les matières de son niveau,
// avec DS / TP / Examen et la note finale de chaque matière
const props = defineProps({
  etudiant: Object
})

const { cours, notes } = inject('donnees')

const lignes = computed(() =>
  cours.value
    .filter((c) => c.niveau === props.etudiant.niveau)
    .map((c) => {
      const note = notes.value.find((n) => n.etudiantId === props.etudiant.id && n.coursId === c.id)
      return {
        cours: c,
        ponderations: ponderationsDe(c),
        ds: note ? note.ds : null,
        tp: note ? note.tp : null,
        examen: note ? note.examen : null,
        finale: noteFinale(note, c)
      }
    })
)

const creditsValides = computed(() =>
  lignes.value.filter((l) => l.finale !== null && l.finale >= 10).reduce((total, l) => total + l.cours.credits, 0)
)

const creditsTotal = computed(() => lignes.value.reduce((total, l) => total + l.cours.credits, 0))

// Affiche une note d'épreuve : "—" si pas encore saisie, "·" si l'épreuve n'existe pas dans ce cours
const afficher = (ligne, epreuve) => {
  if (ligne.ponderations[epreuve] === 0) return '·'
  return ligne[epreuve] === null ? '—' : ligne[epreuve]
}
</script>

<template>
  <div>
    <p v-if="lignes.length === 0" class="vide">Aucune matière pour le niveau {{ etudiant.niveau }}.</p>

    <div v-else class="table-conteneur">
      <table class="tableau">
        <thead>
          <tr>
            <th>Matière</th>
            <th>Coef.</th>
            <th>DS</th>
            <th>TP</th>
            <th>Examen</th>
            <th>Note finale</th>
            <th>Mention</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ligne in lignes" :key="ligne.cours.id">
            <td>
              <strong>{{ ligne.cours.nom }}</strong>
              <small class="code">{{ ligne.cours.code }}</small>
              <small class="calcul">
                DS {{ ligne.ponderations.ds }} %<template v-if="ligne.ponderations.tp > 0"> · TP {{ ligne.ponderations.tp }} %</template> · Examen {{ ligne.ponderations.examen }} %
              </small>
            </td>
            <td>{{ ligne.cours.coefficient }}</td>
            <td>{{ afficher(ligne, 'ds') }}</td>
            <td>{{ afficher(ligne, 'tp') }}</td>
            <td>{{ afficher(ligne, 'examen') }}</td>
            <td><strong class="finale">{{ ligne.finale === null ? '—' : ligne.finale }}</strong></td>
            <td>
              <span v-if="ligne.finale !== null" class="badge" :class="mention(ligne.finale).classe">
                {{ mention(ligne.finale).texte }}
              </span>
              <span v-else class="non-saisie">En attente</span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td><strong>Moyenne générale</strong></td>
            <td colspan="4">{{ creditsValides }} / {{ creditsTotal }} crédits validés</td>
            <td><strong class="finale">{{ etudiant.moyenne }}</strong></td>
            <td>
              <span v-if="etudiant.moyenne >= 10" class="badge badge-succes">Admis</span>
              <span v-else class="badge badge-danger">Ajourné</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  </div>
</template>

<style scoped>
.code {
  margin-left: 8px;
  color: var(--muted);
}

.calcul {
  display: block;
  color: var(--muted);
  font-size: 0.75rem;
}

.finale {
  color: var(--primary);
  font-variant-numeric: tabular-nums;
}

.non-saisie {
  color: var(--muted);
  font-size: 0.85rem;
}

tfoot td {
  padding: 12px 14px;
  background: var(--bg);
  font-variant-numeric: tabular-nums;
}
</style>
