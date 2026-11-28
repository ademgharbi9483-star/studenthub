<script setup>
import { ref, reactive, watch } from 'vue'
import Panel from '../commun/Panel.vue'
import { niveaux } from '../../data/donneesInitiales.js'

// Prop : l'étudiant à modifier (null = mode ajout)
const props = defineProps({
  etudiant: {
    type: Object,
    default: null
  }
})

// Événements envoyés au parent (App.vue)
const emit = defineEmits(['ajouter-etudiant', 'modifier-etudiant', 'annuler'])

// Champs regroupés dans un seul objet réactif (TP4 – partie 3)
// ⚠️ Pas de déstructuration : const { nom } = formulaire perdrait la réactivité
const formulaire = reactive({
  nom: '',
  specialite: '',
  niveau: 'L1',
  moyenne: null
})

const erreur = ref('')

const vider = () => {
  Object.assign(formulaire, { nom: '', specialite: '', niveau: 'L1', moyenne: null })
  erreur.value = ''
}

// Quand on clique sur "Modifier", le parent change la prop etudiant :
// watch remplit le formulaire avec ses informations (ou le vide si null)
watch(() => props.etudiant, (etudiant) => {
  if (etudiant) {
    Object.assign(formulaire, {
      nom: etudiant.nom,
      specialite: etudiant.specialite,
      niveau: etudiant.niveau,
      moyenne: etudiant.moyenne
    })
    erreur.value = ''
  } else {
    vider()
  }
}, { immediate: true })

// Directive locale : met le curseur dans le champ dès son affichage (TP4 – partie 4)
const vFocus = {
  mounted(el) {
    el.focus()
  }
}

const valider = () => {
  // Validation simple
  if (!formulaire.nom.trim() || !formulaire.specialite.trim()) {
    erreur.value = 'Le nom et la spécialité sont obligatoires.'
    return
  }
  if (formulaire.moyenne === null || formulaire.moyenne === '' || formulaire.moyenne < 0 || formulaire.moyenne > 20) {
    erreur.value = 'La moyenne doit être comprise entre 0 et 20.'
    return
  }

  const donnees = {
    nom: formulaire.nom.trim(),
    specialite: formulaire.specialite.trim(),
    niveau: formulaire.niveau,
    moyenne: formulaire.moyenne
  }

  if (props.etudiant) {
    emit('modifier-etudiant', { id: props.etudiant.id, ...donnees })
  } else {
    emit('ajouter-etudiant', donnees)
    vider()
  }
}
</script>

<template>
  <Panel>
    <template #titre>{{ etudiant ? '✏️ Modifier un étudiant' : '➕ Ajouter un étudiant' }}</template>

    <!-- @submit.prevent : empêche le rechargement de la page -->
    <form class="formulaire" @submit.prevent="valider">
      <label>
        Nom complet
        <input v-focus v-model="formulaire.nom" class="champ" placeholder="Ex : Ahmed Ben Ali">
      </label>

      <label>
        Spécialité
        <input v-model="formulaire.specialite" class="champ" placeholder="Ex : Génie Logiciel">
      </label>

      <div class="ligne">
        <label>
          Niveau
          <select v-model="formulaire.niveau" class="champ">
            <option v-for="n in niveaux" :key="n" :value="n">{{ n }}</option>
          </select>
        </label>

        <label>
          Moyenne initiale
          <!-- .number : convertit automatiquement le texte en nombre -->
          <input v-model.number="formulaire.moyenne" type="number" step="0.25" min="0" max="20" class="champ" placeholder="0 - 20">
        </label>
      </div>

      <p class="aide">Dès que l'étudiant a des notes, sa moyenne est calculée à partir de ses notes.</p>

      <p v-if="erreur" class="message message-erreur">{{ erreur }}</p>

      <div class="boutons">
        <button v-if="etudiant" type="button" class="btn btn-secondaire" @click="emit('annuler')">Annuler</button>
        <button type="submit" class="btn btn-primaire">{{ etudiant ? 'Enregistrer' : 'Ajouter' }}</button>
      </div>
    </form>
  </Panel>
</template>

<style scoped>
.aide {
  font-size: 0.78rem;
  color: var(--muted);
}
</style>
