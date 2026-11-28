<script setup>
import { computed, inject } from 'vue'
import { mention } from '../../data/resultats.js'

// Relevé de notes d'UN étudiant : toutes les matières de son niveau
const props = defineProps({
  etudiant: Object
})

const { cours, notes } = inject('donnees')

const lignes = computed(() =>
  cours.value
    .filter((c) => c.niveau === props.etudiant.niveau)
    .map((c) => {
      const note = notes.value.find((n) => n.etudiantId === props.etudiant.id && n.coursId === c.id)
      return { cours: c, note: note ? note.note : null }
    })
)

const creditsValides = computed(() =>
  lignes.value.filter((l) => l.note !== null && l.note >= 10).reduce((total, l) => total + l.cours.credits, 0)
)

const creditsTotal = computed(() => lignes.value.reduce((total, l) => total + l.cours.credits, 0))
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
            <th>Crédits</th>
            <th>Note / 20</th>
            <th>Mention</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="ligne in lignes" :key="ligne.cours.id">
            <td>
              <strong>{{ ligne.cours.nom }}</strong>
              <small class="code">{{ ligne.cours.code }}</small>
            </td>
            <td>{{ ligne.cours.coefficient }}</td>
            <td>{{ ligne.cours.credits }}</td>
            <td><strong>{{ ligne.note === null ? '—' : ligne.note }}</strong></td>
            <td>
              <span v-if="ligne.note !== null" class="badge" :class="mention(ligne.note).classe">
                {{ mention(ligne.note).texte }}
              </span>
              <span v-else class="non-saisie">Non saisie</span>
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td><strong>Moyenne générale</strong></td>
            <td></td>
            <td>{{ creditsValides }} / {{ creditsTotal }} validés</td>
            <td><strong>{{ etudiant.moyenne }}</strong></td>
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
