<script setup>
import { ref, reactive, computed, inject } from 'vue'
import Panel from '../commun/Panel.vue'
import { typesAnnonce } from '../../data/donneesInitiales.js'
import { formaterDate } from '../../data/stockage.js'

// Données et actions partagées par App.vue (provide / inject)
const { annonces } = inject('donnees')
const actions = inject('actions')
const confirmer = inject('confirmer')
const estAdmin = inject('estAdmin')

// ---------- Filtre ----------
const filtreType = ref('toutes')

const annoncesFiltrees = computed(() =>
  annonces.value
    .filter((a) => filtreType.value === 'toutes' || a.type === filtreType.value)
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id) // plus récentes d'abord
)

// Couleur du badge selon le type
const classeType = (type) => {
  if (type === 'Examens') return 'badge-danger'
  if (type === 'Projet') return 'badge-info'
  if (type === 'Événement') return 'badge-succes'
  return 'badge-alerte'
}

// ---------- Formulaire (admin) ----------
const formulaire = reactive({
  titre: '',
  contenu: '',
  type: 'Administration'
})
const erreur = ref('')

const publier = () => {
  if (!formulaire.titre.trim() || !formulaire.contenu.trim()) {
    erreur.value = 'Le titre et le contenu sont obligatoires.'
    return
  }
  actions.ajouterAnnonce({
    titre: formulaire.titre.trim(),
    contenu: formulaire.contenu.trim(),
    type: formulaire.type
  })
  Object.assign(formulaire, { titre: '', contenu: '', type: 'Administration' })
  erreur.value = ''
}

const supprimer = (annonce) => {
  confirmer({
    titre: 'Supprimer cette annonce ?',
    message: `« ${annonce.titre} » ne sera plus visible par les étudiants.`,
    texteBouton: 'Supprimer',
    action: () => actions.supprimerAnnonce(annonce.id)
  })
}
</script>

<template>
  <section>
    <h1 class="page-titre">Annonces</h1>
    <p class="page-sous-titre">Informations officielles de l'université.</p>

    <div class="grille-page" :class="{ pleine: !estAdmin }">
      <Panel v-if="estAdmin">
        <template #titre>📢 Publier une annonce</template>

        <form class="formulaire" @submit.prevent="publier">
          <label>
            Titre
            <input v-model="formulaire.titre" class="champ" maxlength="90" placeholder="Ex : Report du TP de réseaux">
          </label>

          <label>
            Type
            <select v-model="formulaire.type" class="champ">
              <option v-for="t in typesAnnonce" :key="t" :value="t">{{ t }}</option>
            </select>
          </label>

          <label>
            Contenu
            <textarea v-model="formulaire.contenu" class="champ" rows="5" maxlength="500" placeholder="Détails de l'annonce…"></textarea>
          </label>
          <small class="compteur">{{ formulaire.contenu.length }} / 500 caractères</small>

          <p v-if="erreur" class="message message-erreur">{{ erreur }}</p>

          <button type="submit" class="btn btn-primaire">Publier</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>Toutes les annonces ({{ annoncesFiltrees.length }})</template>
        <template #actions>
          <select v-model="filtreType" class="champ choix-type" aria-label="Filtrer par type">
            <option value="toutes">Tous les types</option>
            <option v-for="t in typesAnnonce" :key="t" :value="t">{{ t }}</option>
          </select>
        </template>

        <p v-if="annoncesFiltrees.length === 0" class="vide">Aucune annonce.</p>

        <div v-else class="liste-annonces">
          <article v-for="a in annoncesFiltrees" :key="a.id" class="annonce">
            <div class="annonce-entete">
              <span class="badge" :class="classeType(a.type)">{{ a.type }}</span>
              <time>{{ formaterDate(a.date) }}</time>
            </div>
            <h3>{{ a.titre }}</h3>
            <p>{{ a.contenu }}</p>
            <button v-if="estAdmin" class="btn btn-danger supprimer" @click="supprimer(a)">Supprimer</button>
          </article>
        </div>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
textarea.champ {
  resize: vertical;
  font-family: inherit;
}

.compteur {
  margin-top: -8px;
  color: var(--muted);
  font-size: 0.75rem;
  text-align: right;
}

.choix-type {
  width: auto;
}

.liste-annonces {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.annonce {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
}

.annonce-entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.annonce time {
  color: var(--muted);
  font-size: 0.8rem;
  font-variant-numeric: tabular-nums;
}

.annonce h3 {
  font-size: 1rem;
}

.annonce p {
  color: var(--muted);
  font-size: 0.9rem;
  white-space: pre-line;
}

.supprimer {
  align-self: flex-start;
  padding: 6px 12px;
  font-size: 0.8rem;
}
</style>
