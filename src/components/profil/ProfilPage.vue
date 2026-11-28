<script setup>
import { ref, reactive, inject } from 'vue'
import Panel from '../commun/Panel.vue'
import ThemeSelector from '../layout/ThemeSelector.vue'
import { libellesRoles } from '../../data/utilisateurs.js'

// Utilisateur connecté et actions (provide / inject)
const utilisateur = inject('utilisateur')
const actions = inject('actions')
const estAdmin = inject('estAdmin')

// ---------- Modifier le nom ----------
const nom = ref(utilisateur.value.nom)
const messageNom = ref({ texte: '', ok: true })

const enregistrerNom = () => {
  // Les actions retournent un message d'erreur, ou '' si tout va bien
  const erreur = actions.modifierNom(nom.value)
  messageNom.value = erreur ? { texte: erreur, ok: false } : { texte: 'Nom mis à jour.', ok: true }
}

// ---------- Changer le mot de passe ----------
const motsDePasse = reactive({
  ancien: '',
  nouveau: '',
  confirmation: ''
})
const messageMdp = ref({ texte: '', ok: true })

const changerMotDePasse = () => {
  if (motsDePasse.nouveau !== motsDePasse.confirmation) {
    messageMdp.value = { texte: 'Les deux nouveaux mots de passe ne sont pas identiques.', ok: false }
    return
  }
  const erreur = actions.changerMotDePasse(motsDePasse.ancien, motsDePasse.nouveau)
  if (erreur) {
    messageMdp.value = { texte: erreur, ok: false }
    return
  }
  messageMdp.value = { texte: 'Mot de passe modifié.', ok: true }
  Object.assign(motsDePasse, { ancien: '', nouveau: '', confirmation: '' })
}

// ---------- Réinitialiser les données (admin) ----------
const confirmer = inject('confirmer')

const reinitialiser = () => {
  confirmer({
    titre: 'Réinitialiser les données ?',
    message: 'Les données d’exemple seront remises. Tous les ajouts et les comptes créés seront perdus.',
    texteBouton: 'Réinitialiser',
    action: () => actions.reinitialiser()
  })
}
</script>

<template>
  <section>
    <h1 class="page-titre">Mon profil</h1>
    <p class="page-sous-titre">Vos informations et vos paramètres.</p>

    <div class="grille-profil">
      <Panel>
        <template #titre>👤 Informations</template>

        <div class="identite">
          <span class="avatar">{{ utilisateur.nom.charAt(0) }}</span>
          <div>
            <h2>{{ utilisateur.nom }}</h2>
            <p>{{ utilisateur.email }}</p>
            <span class="badge" :class="estAdmin ? 'badge-info' : 'badge-alerte'">{{ libellesRoles[utilisateur.role] }}</span>
          </div>
        </div>

        <form class="formulaire" @submit.prevent="enregistrerNom">
          <label>
            Nom affiché
            <input v-model="nom" class="champ" autocomplete="name">
          </label>
          <p v-if="messageNom.texte" class="message" :class="messageNom.ok ? 'message-succes' : 'message-erreur'">
            {{ messageNom.texte }}
          </p>
          <button type="submit" class="btn btn-primaire">Enregistrer le nom</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>🔒 Mot de passe</template>

        <form class="formulaire" @submit.prevent="changerMotDePasse">
          <label>
            Mot de passe actuel
            <input v-model="motsDePasse.ancien" type="password" class="champ" autocomplete="current-password">
          </label>
          <label>
            Nouveau mot de passe (6 caractères minimum)
            <input v-model="motsDePasse.nouveau" type="password" class="champ" autocomplete="new-password">
          </label>
          <label>
            Confirmer le nouveau mot de passe
            <input v-model="motsDePasse.confirmation" type="password" class="champ" autocomplete="new-password">
          </label>
          <p v-if="messageMdp.texte" class="message" :class="messageMdp.ok ? 'message-succes' : 'message-erreur'">
            {{ messageMdp.texte }}
          </p>
          <button type="submit" class="btn btn-primaire">Changer le mot de passe</button>
        </form>
      </Panel>

      <Panel>
        <template #titre>⚙️ Paramètres</template>

        <div class="parametre">
          <div>
            <strong>Thème</strong>
            <p>Clair ou sombre, mémorisé sur cet appareil.</p>
          </div>
          <ThemeSelector />
        </div>

        <div v-if="estAdmin" class="parametre">
          <div>
            <strong>Données de démonstration</strong>
            <p>Remet les étudiants, cours, notes, absences, séances, annonces et comptes d'origine.</p>
          </div>
          <button class="btn btn-danger" @click="reinitialiser">Réinitialiser</button>
        </div>

        <p class="note-stockage">
          ℹ️ Les données sont enregistrées dans ce navigateur (localStorage). Elles ne sont pas partagées avec d'autres appareils.
        </p>
      </Panel>
    </div>
  </section>
</template>

<style scoped>
.grille-profil {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
  align-items: start;
}

.identite {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 18px;
}

.identite h2 {
  font-size: 1.15rem;
}

.identite p {
  color: var(--muted);
  font-size: 0.88rem;
  margin-bottom: 4px;
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: var(--primary);
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 700;
}

.parametre {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}

.parametre p {
  color: var(--muted);
  font-size: 0.82rem;
  max-width: 34ch;
}

.note-stockage {
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.8rem;
}
</style>
