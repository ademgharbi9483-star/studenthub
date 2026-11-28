<script setup>
import { ref, reactive, computed } from 'vue'
import Panel from '../commun/Panel.vue'
import { libellesRoles, verifierNouveauCompte } from '../../data/utilisateurs.js'

// Props envoyées par App.vue
const props = defineProps({
  comptes: Array,
  idConnecte: Number // l'admin connecté ne peut pas supprimer son propre compte
})

// Les changements remontent à App.vue (qui possède la liste des comptes)
const emit = defineEmits(['ajouter-compte', 'supprimer-compte'])

// Formulaire de création (reactive – TP4)
const formulaire = reactive({
  nom: '',
  email: '',
  motDePasse: '',
  role: 'etudiant'
})

const erreur = ref('')
const succes = ref('')

// Valeurs dérivées (computed)
const nombreAdmins = computed(() => props.comptes.filter((c) => c.role === 'admin').length)

// On peut supprimer un compte sauf : soi-même, et le dernier administrateur
const peutSupprimer = (compte) =>
  compte.id !== props.idConnecte && !(compte.role === 'admin' && nombreAdmins.value === 1)

const creer = () => {
  succes.value = ''
  const message = verifierNouveauCompte(formulaire, props.comptes)
  if (message) {
    erreur.value = message
    return
  }

  emit('ajouter-compte', {
    nom: formulaire.nom.trim(),
    email: formulaire.email.trim().toLowerCase(),
    motDePasse: formulaire.motDePasse,
    role: formulaire.role
  })

  succes.value = `Compte ${libellesRoles[formulaire.role].toLowerCase()} créé pour ${formulaire.nom.trim()}.`
  Object.assign(formulaire, { nom: '', email: '', motDePasse: '', role: 'etudiant' })
  erreur.value = ''
}

const supprimer = (compte) => {
  if (confirm(`Supprimer le compte de ${compte.nom} ?`)) {
    emit('supprimer-compte', compte.id)
  }
}
</script>

<template>
  <section>
    <h1 class="page-titre">Utilisateurs</h1>
    <p class="page-sous-titre">Créez les comptes administrateur et étudiant, et gérez les accès à la plateforme.</p>

    <div class="grille">
      <Panel>
        <template #titre>👤 Créer un compte</template>

        <form class="formulaire" @submit.prevent="creer">
          <label>
            Nom complet
            <input v-model="formulaire.nom" class="champ" placeholder="Ex : Mme Salma Karray">
          </label>

          <label>
            Email
            <input v-model="formulaire.email" type="email" class="champ" placeholder="nom@studenthub.tn">
          </label>

          <label>
            Mot de passe (6 caractères minimum)
            <input v-model="formulaire.motDePasse" type="password" class="champ" placeholder="••••••••" autocomplete="new-password">
          </label>

          <label>
            Rôle
            <select v-model="formulaire.role" class="champ">
              <option value="etudiant">{{ libellesRoles.etudiant }}</option>
              <option value="admin">{{ libellesRoles.admin }}</option>
            </select>
          </label>

          <p v-if="erreur" class="message erreur">{{ erreur }}</p>
          <p v-if="succes" class="message succes">{{ succes }}</p>

          <button type="submit" class="btn btn-primaire">Créer le compte</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>📋 Comptes ({{ comptes.length }})</template>

        <div class="table-conteneur">
          <table>
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Rôle</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="compte in comptes" :key="compte.id">
                <td>
                  <strong>{{ compte.nom }}</strong>
                  <span v-if="compte.id === idConnecte" class="vous">(vous)</span>
                </td>
                <td>{{ compte.email }}</td>
                <td>
                  <span class="badge" :class="compte.role === 'admin' ? 'badge-admin' : 'badge-etudiant'">
                    {{ libellesRoles[compte.role] }}
                  </span>
                </td>
                <td>
                  <button v-if="peutSupprimer(compte)" class="btn btn-danger" @click="supprimer(compte)">Supprimer</button>
                  <span v-else class="protege">Protégé</span>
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
.grille {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 20px;
  align-items: start;
}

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

.message {
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
}

.erreur {
  background: var(--danger-soft);
  color: var(--danger);
}

.succes {
  background: var(--success-soft);
  color: var(--success);
}

.table-conteneur {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

th {
  text-align: left;
  padding: 10px 14px;
  color: var(--muted);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border);
  background: var(--bg);
}

td {
  padding: 12px 14px;
  border-bottom: 1px solid var(--border);
  white-space: nowrap;
}

td .btn {
  padding: 6px 12px;
  font-size: 0.8rem;
}

.vous {
  margin-left: 6px;
  color: var(--muted);
  font-size: 0.8rem;
}

.protege {
  color: var(--muted);
  font-size: 0.8rem;
}

.badge-admin {
  background: var(--primary-soft);
  color: var(--primary);
}

.badge-etudiant {
  background: var(--warning-soft);
  color: var(--warning);
}

@media (max-width: 1100px) {
  .grille {
    grid-template-columns: 1fr;
  }
}
</style>
