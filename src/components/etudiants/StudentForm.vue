<script setup>
import { ref, reactive } from 'vue'
import Panel from '../commun/Panel.vue'

// Champs regroupés dans un seul objet réactif (TP4 – partie 3)
// ⚠️ Pas de déstructuration : const { nom } = formulaire perdrait la réactivité
const formulaire = reactive({
  nom: '',
  specialite: '',
  niveau: 'L1',
  moyenne: null
})

const erreur = ref('')
const niveaux = ['L1', 'L2', 'L3', 'M1', 'M2']

// Directive locale : met le curseur dans le champ dès son affichage (TP4 – partie 4)
const vFocus = {
  mounted(el) {
    el.focus()
  }
}

// Événement envoyé au parent avec le nouvel étudiant
const emit = defineEmits(['ajouter-etudiant'])

const ajouter = () => {
  // Validation simple
  if (!formulaire.nom.trim() || !formulaire.specialite.trim()) {
    erreur.value = 'Le nom et la spécialité sont obligatoires.'
    return
  }
  if (formulaire.moyenne === null || formulaire.moyenne === '' || formulaire.moyenne < 0 || formulaire.moyenne > 20) {
    erreur.value = 'La moyenne doit être comprise entre 0 et 20.'
    return
  }

  // On envoie une copie simple de l'objet au parent (App.vue)
  emit('ajouter-etudiant', {
    nom: formulaire.nom.trim(),
    specialite: formulaire.specialite.trim(),
    niveau: formulaire.niveau,
    moyenne: formulaire.moyenne
  })

  // On vide le formulaire en modifiant les propriétés (l'objet reste réactif)
  Object.assign(formulaire, { nom: '', specialite: '', niveau: 'L1', moyenne: null })
  erreur.value = ''
}
</script>

<template>
  <Panel>
    <template #titre>➕ Ajouter un étudiant</template>

    <!-- @submit.prevent : empêche le rechargement de la page -->
    <form class="formulaire" @submit.prevent="ajouter">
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
          Moyenne
          <!-- .number : convertit automatiquement le texte en nombre -->
          <input v-model.number="formulaire.moyenne" type="number" step="0.25" min="0" max="20" class="champ" placeholder="0 - 20">
        </label>
      </div>

      <p v-if="erreur" class="erreur">{{ erreur }}</p>

      <button type="submit" class="btn btn-primaire">Ajouter</button>
    </form>
  </Panel>
</template>

<style scoped>
.formulaire {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 600;
  color: var(--muted);
}

.ligne {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.erreur {
  background: var(--danger-soft);
  color: var(--danger);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
}
</style>
