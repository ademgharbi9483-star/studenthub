<script setup>
import { ref, reactive, computed, inject, watch } from 'vue'
import Panel from '../commun/Panel.vue'
import { niveaux, jours, creneaux, typesSeance } from '../../data/donneesInitiales.js'

// Données et actions partagées par App.vue (provide / inject)
const { cours, seances } = inject('donnees')
const actions = inject('actions')
const confirmer = inject('confirmer')
const estAdmin = inject('estAdmin')
const etudiantConnecte = inject('etudiantConnecte') // côté étudiant : sa propre fiche

// Niveau affiché (v-model) : l'étudiant voit directement celui de sa promotion
const niveauChoisi = ref(etudiantConnecte.value ? etudiantConnecte.value.niveau : 'L3')

// Jour d'aujourd'hui (pour mettre la colonne en évidence)
const nomsJours = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']
const jourActuel = nomsJours[new Date().getDay()]

// Les cours du niveau choisi
const coursDuNiveau = computed(() => cours.value.filter((c) => c.niveau === niveauChoisi.value))

const trouverCours = (id) => cours.value.find((c) => c.id === id)

// Séances du niveau choisi, avec les infos du cours
const seancesDuNiveau = computed(() =>
  seances.value
    .map((s) => ({ ...s, cours: trouverCours(s.coursId) }))
    .filter((s) => s.cours && s.cours.niveau === niveauChoisi.value)
)

// Séance placée dans une case du tableau (jour + créneau), ou undefined
const seanceA = (jour, creneau) =>
  seancesDuNiveau.value.find((s) => s.jour === jour && s.creneau === creneau)

const heuresParSemaine = computed(() => (seancesDuNiveau.value.length * 1.5).toString().replace('.', ','))

// ---------- Formulaire (admin) ----------
const formulaire = reactive({
  coursId: null,
  jour: 'Lundi',
  creneau: 0,
  salle: '',
  type: 'Cours'
})
const erreur = ref('')

// Quand on change de niveau, on présélectionne le premier cours de ce niveau
watch(coursDuNiveau, (liste) => {
  formulaire.coursId = liste.length > 0 ? liste[0].id : null
}, { immediate: true })

const ajouter = () => {
  if (!formulaire.coursId || !formulaire.salle.trim()) {
    erreur.value = 'Choisissez un cours et indiquez une salle.'
    return
  }
  if (seanceA(formulaire.jour, formulaire.creneau)) {
    erreur.value = `Le créneau ${formulaire.jour} ${creneaux[formulaire.creneau]} est déjà occupé en ${niveauChoisi.value}.`
    return
  }
  const salle = formulaire.salle.trim()
  const salleOccupee = seances.value.some((s) =>
    s.jour === formulaire.jour && s.creneau === formulaire.creneau && s.salle.toLowerCase() === salle.toLowerCase()
  )
  if (salleOccupee) {
    erreur.value = `La salle ${salle} est déjà utilisée à ce créneau.`
    return
  }

  actions.ajouterSeance({
    coursId: formulaire.coursId,
    jour: formulaire.jour,
    creneau: formulaire.creneau,
    salle,
    type: formulaire.type
  })
  formulaire.salle = ''
  erreur.value = ''
}

const supprimer = (seance) => {
  confirmer({
    titre: 'Supprimer cette séance ?',
    message: `${seance.cours.nom} (${seance.type}) · ${seance.jour} ${creneaux[seance.creneau]} · ${seance.salle}`,
    texteBouton: 'Supprimer',
    action: () => actions.supprimerSeance(seance.id)
  })
}
</script>

<template>
  <section>
    <h1 class="page-titre">{{ etudiantConnecte ? 'Mon emploi du temps' : 'Emploi du temps' }}</h1>
    <p class="page-sous-titre">Semaine type · séances de 1h30.</p>

    <div class="grille-page" :class="{ pleine: !estAdmin }">
      <Panel v-if="estAdmin">
        <template #titre>➕ Ajouter une séance ({{ niveauChoisi }})</template>

        <form class="formulaire" @submit.prevent="ajouter">
          <label>
            Cours
            <select v-model="formulaire.coursId" class="champ">
              <option v-for="c in coursDuNiveau" :key="c.id" :value="c.id">{{ c.nom }}</option>
            </select>
          </label>

          <div class="ligne">
            <label>
              Jour
              <select v-model="formulaire.jour" class="champ">
                <option v-for="j in jours" :key="j" :value="j">{{ j }}</option>
              </select>
            </label>
            <label>
              Créneau
              <select v-model.number="formulaire.creneau" class="champ">
                <option v-for="(c, index) in creneaux" :key="c" :value="index">{{ c }}</option>
              </select>
            </label>
          </div>

          <div class="ligne">
            <label>
              Salle
              <input v-model="formulaire.salle" class="champ" placeholder="Ex : Labo 2">
            </label>
            <label>
              Type
              <select v-model="formulaire.type" class="champ">
                <option v-for="t in typesSeance" :key="t" :value="t">{{ t }}</option>
              </select>
            </label>
          </div>

          <p v-if="erreur" class="message message-erreur">{{ erreur }}</p>

          <button type="submit" class="btn btn-primaire" :disabled="coursDuNiveau.length === 0">Ajouter la séance</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>🕒 Semaine {{ niveauChoisi }} · {{ seancesDuNiveau.length }} séances ({{ heuresParSemaine }} h)</template>
        <!-- L'étudiant lié ne change pas de niveau : il voit sa promotion -->
        <template v-if="!etudiantConnecte" #actions>
          <select v-model="niveauChoisi" class="champ choix-niveau" aria-label="Choisir le niveau">
            <option v-for="n in niveaux" :key="n" :value="n">{{ n }}</option>
          </select>
        </template>

        <div class="table-conteneur">
          <table class="grille-emploi">
            <thead>
              <tr>
                <th class="col-heure">Horaire</th>
                <th v-for="j in jours" :key="j" :class="{ aujourdhui: j === jourActuel }">{{ j }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(horaire, index) in creneaux" :key="horaire">
                <th class="col-heure">{{ horaire }}</th>
                <td v-for="j in jours" :key="j" :class="{ aujourdhui: j === jourActuel }">
                  <div v-if="seanceA(j, index)" class="seance" :class="seanceA(j, index).type.toLowerCase()">
                    <strong>{{ seanceA(j, index).cours.nom }}</strong>
                    <span>{{ seanceA(j, index).type }} · {{ seanceA(j, index).salle }}</span>
                    <small>{{ seanceA(j, index).cours.enseignant }}</small>
                    <button
                      v-if="estAdmin"
                      class="retirer"
                      title="Supprimer la séance"
                      @click="supprimer(seanceA(j, index))"
                    >✕</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="legende">
          <span><i class="pastille cours"></i> Cours</span>
          <span><i class="pastille td"></i> TD</span>
          <span><i class="pastille tp"></i> TP</span>
          <span v-if="jours.includes(jourActuel)"><i class="pastille jour"></i> Aujourd'hui</span>
        </div>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
.choix-niveau {
  width: auto;
}

.grille-emploi {
  width: 100%;
  min-width: 820px;
  border-collapse: separate;
  border-spacing: 4px;
  table-layout: fixed;
  font-size: 0.82rem;
}

.grille-emploi th {
  padding: 8px 6px;
  color: var(--muted);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-weight: 600;
}

.col-heure {
  width: 110px;
  text-align: left;
  font-variant-numeric: tabular-nums;
}

tbody .col-heure {
  text-transform: none;
  letter-spacing: 0;
}

.grille-emploi td {
  height: 84px;
  vertical-align: top;
  background: var(--bg);
  border-radius: 8px;
}

.grille-emploi .aujourdhui {
  background: var(--primary-soft);
}

thead .aujourdhui {
  color: var(--primary);
  border-radius: 8px;
}

.seance {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  height: 100%;
  padding: 8px 10px;
  border-radius: 8px;
  border-left: 4px solid;
  background: var(--surface);
  box-shadow: var(--shadow);
}

.seance strong {
  line-height: 1.25;
  padding-right: 14px;
}

.seance span,
.seance small {
  color: var(--muted);
}

.seance.cours { border-color: var(--primary); }
.seance.td { border-color: var(--warning); }
.seance.tp { border-color: var(--success); }

.retirer {
  position: absolute;
  top: 4px;
  right: 4px;
  border: none;
  background: transparent;
  color: var(--muted);
  cursor: pointer;
  font-size: 0.8rem;
}

.retirer:hover {
  color: var(--danger);
}

.legende {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 12px;
  font-size: 0.8rem;
  color: var(--muted);
}

.pastille {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  margin-right: 4px;
  vertical-align: -1px;
}

.pastille.cours { background: var(--primary); }
.pastille.td { background: var(--warning); }
.pastille.tp { background: var(--success); }
.pastille.jour { background: var(--primary-soft); border: 1px solid var(--primary); }
</style>
