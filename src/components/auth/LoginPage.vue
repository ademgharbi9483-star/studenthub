<script setup>
import { ref, reactive } from 'vue'
import ThemeSelector from '../layout/ThemeSelector.vue'
import { verifierNouveauCompte } from '../../data/utilisateurs.js'

// La liste des comptes vient de App.vue (prop)
const props = defineProps({
  comptes: Array
})

// On envoie au parent : la connexion réussie, ou le nouveau compte à créer
const emit = defineEmits(['connexion', 'inscription'])

// Mode affiché : 'connexion' ou 'inscription'
const mode = ref('connexion')
const erreur = ref('')
const afficherMotDePasse = ref(false)

// Formulaire de connexion (reactive – TP4)
const connexion = reactive({
  email: '',
  motDePasse: ''
})

// Formulaire d'inscription (reactive – TP4)
const inscription = reactive({
  nom: '',
  email: '',
  motDePasse: '',
  confirmation: ''
})

// Directive locale : curseur dans le premier champ (TP4)
const vFocus = {
  mounted(el) {
    el.focus()
  }
}

const changerMode = (nouveauMode) => {
  mode.value = nouveauMode
  erreur.value = ''
  afficherMotDePasse.value = false
}

const seConnecter = () => {
  if (!connexion.email.trim() || !connexion.motDePasse) {
    erreur.value = 'Veuillez saisir votre email et votre mot de passe.'
    return
  }

  // On cherche un compte qui a le même email ET le même mot de passe
  const compte = props.comptes.find(
    (u) => u.email === connexion.email.trim().toLowerCase() && u.motDePasse === connexion.motDePasse
  )

  if (!compte) {
    erreur.value = 'Email ou mot de passe incorrect.'
    connexion.motDePasse = ''
    return
  }

  // On n'envoie jamais le mot de passe : seulement les infos utiles
  emit('connexion', {
    id: compte.id,
    nom: compte.nom,
    email: compte.email,
    role: compte.role
  })
}

const sInscrire = () => {
  const message = verifierNouveauCompte(inscription, props.comptes)
  if (message) {
    erreur.value = message
    return
  }
  if (inscription.motDePasse !== inscription.confirmation) {
    erreur.value = 'Les deux mots de passe ne sont pas identiques.'
    return
  }

  // L'inscription publique crée TOUJOURS un compte étudiant
  emit('inscription', {
    nom: inscription.nom.trim(),
    email: inscription.email.trim().toLowerCase(),
    motDePasse: inscription.motDePasse,
    role: 'etudiant'
  })
}
</script>

<template>
  <div class="login">
    <div class="login-theme">
      <ThemeSelector />
    </div>

    <div class="card login-carte">
      <div class="login-entete">
        <span class="login-logo">🎓</span>
        <h1>StudentHub</h1>
        <p v-if="mode === 'connexion'">Connectez-vous pour accéder à la plateforme</p>
        <p v-else>Créez votre compte étudiant</p>
      </div>

      <!-- ===== Connexion ===== -->
      <form v-if="mode === 'connexion'" class="login-form" @submit.prevent="seConnecter">
        <label>
          Email
          <input v-focus v-model="connexion.email" type="email" class="champ" placeholder="nom@studenthub.tn" autocomplete="username">
        </label>

        <label>
          Mot de passe
          <div class="mdp">
            <input
              v-model="connexion.motDePasse"
              :type="afficherMotDePasse ? 'text' : 'password'"
              class="champ"
              placeholder="••••••••"
              autocomplete="current-password"
            >
            <button type="button" class="mdp-bouton" @click="afficherMotDePasse = !afficherMotDePasse">
              {{ afficherMotDePasse ? 'Masquer' : 'Afficher' }}
            </button>
          </div>
        </label>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>

        <button type="submit" class="btn btn-primaire">Se connecter</button>

        <p class="bascule">
          Pas encore de compte ?
          <button type="button" class="lien" @click="changerMode('inscription')">Créer un compte</button>
        </p>
      </form>

      <!-- ===== Inscription (étudiant) ===== -->
      <form v-else class="login-form" @submit.prevent="sInscrire">
        <label>
          Nom complet
          <input v-focus v-model="inscription.nom" class="champ" placeholder="Ex : Sarra Trabelsi" autocomplete="name">
        </label>

        <label>
          Email
          <input v-model="inscription.email" type="email" class="champ" placeholder="nom@studenthub.tn" autocomplete="email">
        </label>

        <label>
          Mot de passe (6 caractères minimum)
          <div class="mdp">
            <input
              v-model="inscription.motDePasse"
              :type="afficherMotDePasse ? 'text' : 'password'"
              class="champ"
              placeholder="••••••••"
              autocomplete="new-password"
            >
            <button type="button" class="mdp-bouton" @click="afficherMotDePasse = !afficherMotDePasse">
              {{ afficherMotDePasse ? 'Masquer' : 'Afficher' }}
            </button>
          </div>
        </label>

        <label>
          Confirmer le mot de passe
          <input
            v-model="inscription.confirmation"
            :type="afficherMotDePasse ? 'text' : 'password'"
            class="champ"
            placeholder="••••••••"
            autocomplete="new-password"
          >
        </label>

        <p class="info">Les comptes administrateur sont créés par l'administration.</p>

        <p v-if="erreur" class="erreur">{{ erreur }}</p>

        <button type="submit" class="btn btn-primaire">Créer mon compte</button>

        <p class="bascule">
          Déjà un compte ?
          <button type="button" class="lien" @click="changerMode('connexion')">Se connecter</button>
        </p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  position: relative;
}

.login-theme {
  position: absolute;
  top: 16px;
  right: 16px;
}

.login-carte {
  width: 100%;
  max-width: 420px;
  padding: 32px 28px;
}

.login-entete {
  text-align: center;
  margin-bottom: 24px;
}

.login-logo {
  font-size: 2.4rem;
}

.login-entete h1 {
  font-size: 1.6rem;
  color: var(--primary);
}

.login-entete p {
  color: var(--muted);
  font-size: 0.92rem;
}

.login-form {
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

.mdp {
  display: flex;
  gap: 8px;
}

.mdp-bouton {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  border-radius: 8px;
  padding: 0 12px;
  font-size: 0.8rem;
  cursor: pointer;
}

.erreur {
  background: var(--danger-soft);
  color: var(--danger);
  padding: 8px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
}

.info {
  font-size: 0.8rem;
  color: var(--muted);
}

.bascule {
  text-align: center;
  font-size: 0.88rem;
  color: var(--muted);
}

.lien {
  border: none;
  background: none;
  color: var(--primary);
  font-weight: 600;
  font-size: inherit;
  cursor: pointer;
  text-decoration: underline;
}
</style>
