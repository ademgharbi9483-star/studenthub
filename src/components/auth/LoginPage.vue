<script setup>
import { ref, reactive } from 'vue'
import ThemeSelector from '../layout/ThemeSelector.vue'
import { utilisateurs, libellesRoles } from '../../data/utilisateurs.js'

// Champs du formulaire (reactive, comme StudentForm – TP4)
const formulaire = reactive({
  email: '',
  motDePasse: ''
})

const erreur = ref('')
const afficherMotDePasse = ref(false)

// Directive locale : curseur dans le champ email (TP4)
const vFocus = {
  mounted(el) {
    el.focus()
  }
}

// On envoie l'utilisateur connecté au parent (App.vue)
const emit = defineEmits(['connexion'])

const seConnecter = () => {
  if (!formulaire.email.trim() || !formulaire.motDePasse) {
    erreur.value = 'Veuillez saisir votre email et votre mot de passe.'
    return
  }

  // On cherche un compte qui a le même email ET le même mot de passe
  const compte = utilisateurs.find(
    (u) => u.email === formulaire.email.trim().toLowerCase() && u.motDePasse === formulaire.motDePasse
  )

  if (!compte) {
    erreur.value = 'Email ou mot de passe incorrect.'
    formulaire.motDePasse = ''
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

// Remplir le formulaire avec un compte de démonstration
const remplir = (compte) => {
  formulaire.email = compte.email
  formulaire.motDePasse = compte.motDePasse
  erreur.value = ''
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
        <p>Connectez-vous pour accéder à la plateforme</p>
      </div>

      <form class="login-form" @submit.prevent="seConnecter">
        <label>
          Email
          <input v-focus v-model="formulaire.email" type="email" class="champ" placeholder="nom@studenthub.tn" autocomplete="username">
        </label>

        <label>
          Mot de passe
          <div class="mdp">
            <input
              v-model="formulaire.motDePasse"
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
      </form>

      <!-- Comptes de démonstration (pour le prof et les tests) -->
      <div class="demo">
        <p class="demo-titre">Comptes de démonstration</p>
        <button
          v-for="compte in utilisateurs"
          :key="compte.id"
          type="button"
          class="demo-compte"
          @click="remplir(compte)"
        >
          <span class="badge" :class="compte.role === 'admin' ? 'badge-admin' : 'badge-etudiant'">
            {{ libellesRoles[compte.role] }}
          </span>
          <span class="demo-email">{{ compte.email }}</span>
          <span class="demo-mdp">{{ compte.motDePasse }}</span>
        </button>
      </div>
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

.demo {
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-titre {
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}

.demo-compte {
  display: grid;
  grid-template-columns: 110px 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
  font-size: 0.82rem;
  text-align: left;
  cursor: pointer;
}

.demo-compte:hover {
  border-color: var(--primary);
}

.demo-email {
  overflow: hidden;
  text-overflow: ellipsis;
}

.demo-mdp {
  font-family: Consolas, monospace;
  color: var(--muted);
}

.badge-admin {
  background: var(--primary-soft);
  color: var(--primary);
  text-align: center;
}

.badge-etudiant {
  background: var(--warning-soft);
  color: var(--warning);
  text-align: center;
}

@media (max-width: 420px) {
  .demo-compte {
    grid-template-columns: 1fr;
  }
}
</style>
