<script setup>
import { ref, reactive, computed, inject } from 'vue'
import Panel from '../commun/Panel.vue'
import { niveaux } from '../../data/donneesInitiales.js'
import { noteFinale, ponderationsDe } from '../../data/resultats.js'

// Données et actions partagées par App.vue (provide / inject – TP3)
const { cours, etudiants, notes, seances } = inject('donnees')
const actions = inject('actions')
const confirmer = inject('confirmer')
const estAdmin = inject('estAdmin')
const etudiantConnecte = inject('etudiantConnecte')

// ---------- Filtres ----------
const recherche = ref('')
// L'étudiant voit d'abord les cours de son niveau (il peut changer le filtre)
const filtreNiveau = ref(etudiantConnecte.value ? etudiantConnecte.value.niveau : 'tous')

const coursFiltres = computed(() => {
  const texte = recherche.value.toLowerCase()
  return cours.value.filter((c) =>
    (filtreNiveau.value === 'tous' || c.niveau === filtreNiveau.value) &&
    (c.nom.toLowerCase().includes(texte) ||
      c.code.toLowerCase().includes(texte) ||
      c.enseignant.toLowerCase().includes(texte))
  )
})

// ---------- Informations calculées pour chaque cours ----------
// Un étudiant est inscrit à tous les cours de son niveau
const nombreInscrits = (c) => etudiants.value.filter((e) => e.niveau === c.niveau).length

const nombreSeances = (c) => seances.value.filter((s) => s.coursId === c.id).length

// Moyenne du cours = moyenne des notes finales déjà complètes
const moyenneCours = (c) => {
  const finales = notes.value
    .filter((n) => n.coursId === c.id)
    .map((n) => noteFinale(n, c))
    .filter((f) => f !== null)
  if (finales.length === 0) return '—'
  const somme = finales.reduce((total, f) => total + f, 0)
  return (somme / finales.length).toFixed(2)
}

// Texte du calcul : "DS 20 % · TP 20 % · Examen 60 %"
const calculNote = (c) => {
  const p = ponderationsDe(c)
  return p.tp > 0 ? `DS ${p.ds} % · TP ${p.tp} % · Examen ${p.examen} %` : `DS ${p.ds} % · Examen ${p.examen} % (sans TP)`
}

const totalCredits = computed(() => coursFiltres.value.reduce((total, c) => total + c.credits, 0))

// ---------- Formulaire (admin) ----------
const formulaire = reactive({
  code: '',
  nom: '',
  enseignant: '',
  niveau: 'L1',
  credits: 4,
  coefficient: 2,
  // pourcentages de la note finale (TP à 0 = cours sans TP)
  pourcentageDS: 20,
  pourcentageTP: 20,
  pourcentageExamen: 60
})
const erreur = ref('')

// Total des pourcentages, recalculé en direct (doit faire 100)
const totalPourcentages = computed(() =>
  (formulaire.pourcentageDS || 0) + (formulaire.pourcentageTP || 0) + (formulaire.pourcentageExamen || 0)
)

const ajouter = () => {
  const code = formulaire.code.trim().toUpperCase()
  if (!code || !formulaire.nom.trim() || !formulaire.enseignant.trim()) {
    erreur.value = 'Le code, le nom et l’enseignant sont obligatoires.'
    return
  }
  if (cours.value.some((c) => c.code === code)) {
    erreur.value = `Le code ${code} existe déjà.`
    return
  }
  if (!(formulaire.credits > 0) || !(formulaire.coefficient > 0)) {
    erreur.value = 'Les crédits et le coefficient doivent être positifs.'
    return
  }
  const pourcentages = [formulaire.pourcentageDS, formulaire.pourcentageTP, formulaire.pourcentageExamen]
  if (pourcentages.some((p) => typeof p !== 'number' || p < 0) || totalPourcentages.value !== 100) {
    erreur.value = `Les pourcentages DS + TP + Examen doivent faire 100 % (actuellement ${totalPourcentages.value} %).`
    return
  }
  if (formulaire.pourcentageExamen === 0) {
    erreur.value = "L'examen doit compter dans la note finale."
    return
  }

  actions.ajouterCours({
    code,
    nom: formulaire.nom.trim(),
    enseignant: formulaire.enseignant.trim(),
    niveau: formulaire.niveau,
    credits: formulaire.credits,
    coefficient: formulaire.coefficient,
    ponderations: {
      ds: formulaire.pourcentageDS,
      tp: formulaire.pourcentageTP,
      examen: formulaire.pourcentageExamen
    }
  })

  Object.assign(formulaire, {
    code: '', nom: '', enseignant: '', credits: 4, coefficient: 2,
    pourcentageDS: 20, pourcentageTP: 20, pourcentageExamen: 60
  })
  erreur.value = ''
}

const supprimer = (c) => {
  confirmer({
    titre: `Supprimer le cours ${c.code} ?`,
    message: `« ${c.nom} » sera supprimé avec ses notes, absences et séances.`,
    texteBouton: 'Supprimer',
    action: () => actions.supprimerCours(c.id)
  })
}
</script>

<template>
  <section>
    <h1 class="page-titre">Cours et matières</h1>
    <p class="page-sous-titre">
      Chaque étudiant suit automatiquement les cours de son niveau.
    </p>

    <div class="grille-page" :class="{ pleine: !estAdmin }">
      <!-- Formulaire : administrateur uniquement -->
      <Panel v-if="estAdmin">
        <template #titre>➕ Ajouter un cours</template>

        <form class="formulaire" @submit.prevent="ajouter">
          <div class="ligne">
            <label>
              Code
              <input v-model="formulaire.code" class="champ" placeholder="INF304">
            </label>
            <label>
              Niveau
              <select v-model="formulaire.niveau" class="champ">
                <option v-for="n in niveaux" :key="n" :value="n">{{ n }}</option>
              </select>
            </label>
          </div>

          <label>
            Intitulé
            <input v-model="formulaire.nom" class="champ" placeholder="Ex : Développement mobile">
          </label>

          <label>
            Enseignant
            <input v-model="formulaire.enseignant" class="champ" placeholder="Ex : Dr. Karim Haddad">
          </label>

          <div class="ligne">
            <label>
              Crédits
              <input v-model.number="formulaire.credits" type="number" min="1" max="10" class="champ">
            </label>
            <label>
              Coefficient
              <input v-model.number="formulaire.coefficient" type="number" min="0.5" step="0.5" class="champ">
            </label>
          </div>

          <fieldset class="calcul">
            <legend>Calcul de la note finale (%)</legend>
            <div class="trois">
              <label>
                DS
                <input v-model.number="formulaire.pourcentageDS" type="number" min="0" max="100" step="5" class="champ">
              </label>
              <label>
                TP
                <input v-model.number="formulaire.pourcentageTP" type="number" min="0" max="100" step="5" class="champ">
              </label>
              <label>
                Examen
                <input v-model.number="formulaire.pourcentageExamen" type="number" min="0" max="100" step="5" class="champ">
              </label>
            </div>
            <small :class="totalPourcentages === 100 ? 'total-ok' : 'total-ko'">
              Total : {{ totalPourcentages }} % · mettez TP à 0 pour un cours sans TP
            </small>
          </fieldset>

          <p v-if="erreur" class="message message-erreur">{{ erreur }}</p>

          <button type="submit" class="btn btn-primaire">Ajouter le cours</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>📚 Catalogue ({{ coursFiltres.length }} cours · {{ totalCredits }} crédits)</template>

        <div class="filtres-ligne">
          <input v-model="recherche" class="champ" placeholder="🔍 Rechercher (intitulé, code, enseignant)…">
          <select v-model="filtreNiveau" class="champ" aria-label="Filtrer par niveau">
            <option value="tous">Tous les niveaux</option>
            <option v-for="n in niveaux" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>

        <p v-if="coursFiltres.length === 0" class="vide">Aucun cours ne correspond.</p>

        <div v-else class="cartes">
          <article v-for="c in coursFiltres" :key="c.id" class="carte-cours">
            <div class="carte-entete">
              <span class="badge badge-info">{{ c.code }}</span>
              <span class="badge badge-alerte">{{ c.niveau }}</span>
            </div>
            <h3>{{ c.nom }}</h3>
            <p class="enseignant">👨‍🏫 {{ c.enseignant }}</p>
            <p class="formule">🧮 {{ calculNote(c) }}</p>

            <dl class="chiffres">
              <div><dt>Crédits</dt><dd>{{ c.credits }}</dd></div>
              <div><dt>Coef.</dt><dd>{{ c.coefficient }}</dd></div>
              <div><dt>Inscrits</dt><dd>{{ nombreInscrits(c) }}</dd></div>
              <div><dt>Séances/sem.</dt><dd>{{ nombreSeances(c) }}</dd></div>
              <div><dt>Moyenne</dt><dd>{{ moyenneCours(c) }}</dd></div>
            </dl>

            <button v-if="estAdmin" class="btn btn-danger supprimer" @click="supprimer(c)">Supprimer</button>
          </article>
        </div>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
.cartes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 14px;
}

.carte-cours {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}

.carte-entete {
  display: flex;
  justify-content: space-between;
}

.carte-cours h3 {
  font-size: 1rem;
  line-height: 1.3;
}

.enseignant {
  color: var(--muted);
  font-size: 0.85rem;
}

.formule {
  color: var(--muted);
  font-size: 0.78rem;
}

.calcul {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
}

.calcul legend {
  padding: 0 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}

.trois {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.total-ok {
  color: var(--success);
}

.total-ko {
  color: var(--danger);
}

.chiffres {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 4px;
  margin-top: 4px;
  padding-top: 10px;
  border-top: 1px solid var(--border);
}

.chiffres dt {
  font-size: 0.68rem;
  color: var(--muted);
}

.chiffres dd {
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.supprimer {
  align-self: flex-start;
  padding: 6px 12px;
  font-size: 0.8rem;
}
</style>
