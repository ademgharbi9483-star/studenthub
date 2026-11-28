<script setup>
import { ref, computed, provide, watch, watchEffect, onMounted, onUnmounted } from 'vue'

// Connexion et comptes
import LoginPage from './components/auth/LoginPage.vue'
import UserManager from './components/utilisateurs/UserManager.vue'
import { utilisateursParDefaut } from './data/utilisateurs.js'

// Composants de mise en page
import Header from './components/layout/Header.vue'
import Footer from './components/layout/Footer.vue'
import Sidebar from './components/layout/Sidebar.vue'

// Vues
import Dashboard from './components/dashboard/Dashboard.vue'

// Module étudiants
import StudentForm from './components/etudiants/StudentForm.vue'
import StudentList from './components/etudiants/StudentList.vue'
import StudentStats from './components/etudiants/StudentStats.vue'
import StudentCard from './components/etudiants/StudentCard.vue'

// ---------- Variables réactives (TP2) ----------
const titre = ref('StudentHub')

// Vue affichée : 'dashboard', 'etudiants' ou 'utilisateurs' (sans Vue Router pour l'instant)
const vueActive = ref('dashboard')

// ---------- Persistance avec localStorage (TP4 – partie 2) ----------
const CLE_ETUDIANTS = 'studenthub-etudiants'
const CLE_THEME = 'studenthub-theme'
const CLE_SESSION = 'studenthub-session'
const CLE_COMPTES = 'studenthub-comptes'

// ---------- Comptes utilisateurs (sauvegardés comme les étudiants) ----------
function chargerComptes() {
  try {
    const texte = localStorage.getItem(CLE_COMPTES)
    if (texte === null) return utilisateursParDefaut
    const donnees = JSON.parse(texte)
    return Array.isArray(donnees) ? donnees : utilisateursParDefaut
  } catch {
    return utilisateursParDefaut
  }
}

const comptes = ref(chargerComptes())
let prochainIdCompte = Math.max(0, ...comptes.value.map((c) => c.id)) + 1

watch(comptes, (valeur) => {
  localStorage.setItem(CLE_COMPTES, JSON.stringify(valeur))
}, { deep: true })

// ---------- Connexion et rôles ----------
// Utilisateur connecté : null = personne (on affiche la page de connexion)
function chargerSession() {
  try {
    const session = JSON.parse(localStorage.getItem(CLE_SESSION))
    // Si le compte a été supprimé entre-temps, la session n'est plus valable
    return session && comptes.value.some((c) => c.id === session.id) ? session : null
  } catch {
    return null
  }
}

const utilisateur = ref(chargerSession())

// La session survit au rechargement de la page
watch(utilisateur, (valeur) => {
  if (valeur) {
    localStorage.setItem(CLE_SESSION, JSON.stringify(valeur))
  } else {
    localStorage.removeItem(CLE_SESSION)
  }
})

// Rôle calculé à partir de l'utilisateur (valeur dérivée)
const estAdmin = computed(() => utilisateur.value !== null && utilisateur.value.role === 'admin')

// Partagé avec les composants qui doivent cacher des actions (StudentItem…)
provide('estAdmin', estAdmin)

const connecter = (compte) => {
  utilisateur.value = compte
  vueActive.value = 'dashboard'
}

const deconnecter = () => {
  utilisateur.value = null
  etudiantSelectionne.value = null
}

// Ajouter un compte dans la liste (retourne le compte créé)
const creerCompte = (donnees) => {
  const compte = { id: prochainIdCompte++, ...donnees }
  comptes.value.push(compte)
  return compte
}

// Inscription publique (page de connexion) : toujours un compte étudiant,
// puis connexion automatique
const inscrire = (donnees) => {
  const compte = creerCompte({ ...donnees, role: 'etudiant' })
  connecter({ id: compte.id, nom: compte.nom, email: compte.email, role: compte.role })
}

// Page Utilisateurs : seul l'admin peut créer (étudiant ou admin) et supprimer
const ajouterCompte = (donnees) => {
  if (!estAdmin.value) return
  creerCompte(donnees)
}

const supprimerCompte = (id) => {
  if (!estAdmin.value || id === utilisateur.value.id) return // pas son propre compte
  comptes.value = comptes.value.filter((c) => c.id !== id)
}

// Données d'exemple utilisées au tout premier lancement
const etudiantsParDefaut = [
  { id: 1, nom: 'Ahmed Ben Ali', specialite: 'Génie Logiciel', niveau: 'L3', moyenne: 14.5 },
  { id: 2, nom: 'Sarra Trabelsi', specialite: 'Informatique', niveau: 'L2', moyenne: 16.25 },
  { id: 3, nom: 'Mohamed Jaziri', specialite: 'Réseaux', niveau: 'L3', moyenne: 9.5 },
  { id: 4, nom: 'Ines Mansouri', specialite: 'Multimédia', niveau: 'L1', moyenne: 12 },
  { id: 5, nom: 'Youssef Hammami', specialite: 'Génie Logiciel', niveau: 'M1', moyenne: 8.75 }
]

// Charger les étudiants sauvegardés (en gérant un JSON invalide)
function chargerEtudiants() {
  try {
    const texte = localStorage.getItem(CLE_ETUDIANTS)
    if (texte === null) return etudiantsParDefaut // rien de sauvegardé
    const donnees = JSON.parse(texte)
    return Array.isArray(donnees) ? donnees : etudiantsParDefaut
  } catch {
    return etudiantsParDefaut // JSON invalide
  }
}

// Le tableau des étudiants est conservé dans App.vue (TP3 – exercice 5)
const etudiants = ref(chargerEtudiants())

// Prochain identifiant adapté au contenu chargé
let prochainId = Math.max(0, ...etudiants.value.map((e) => e.id)) + 1

// Sauvegarder à chaque modification (deep : surveille aussi les push / changements internes)
watch(etudiants, (valeur) => {
  localStorage.setItem(CLE_ETUDIANTS, JSON.stringify(valeur))
}, { deep: true })

// Thème partagé avec provide/inject (TP3 – exercice 4), lui aussi sauvegardé
const theme = ref(localStorage.getItem(CLE_THEME) === 'sombre' ? 'sombre' : 'clair')
provide('theme', theme)

watch(theme, (valeur) => {
  localStorage.setItem(CLE_THEME, valeur)
})

// Étudiant affiché dans la fiche détaillée (null = aucune fiche)
const etudiantSelectionne = ref(null)

// ---------- Statistiques calculées (computed) ----------
const totalEtudiants = computed(() => etudiants.value.length)

const nombreAdmis = computed(() => etudiants.value.filter((e) => e.moyenne >= 10).length)

// Valeur dérivée : on ne l'enregistre pas séparément (TP4 – partie 1)
const nombreAjournes = computed(() => totalEtudiants.value - nombreAdmis.value)

const moyenneGenerale = computed(() => {
  if (etudiants.value.length === 0) return 0
  const somme = etudiants.value.reduce((total, e) => total + e.moyenne, 0)
  return (somme / etudiants.value.length).toFixed(2)
})

// On fournit les statistiques aux composants descendants
provide('totalEtudiants', totalEtudiants)
provide('nombreAdmis', nombreAdmis)
provide('nombreAjournes', nombreAjournes)
provide('moyenneGenerale', moyenneGenerale)

// ---------- watchEffect : titre de l'onglet (TP4 – partie 3) ----------
watchEffect(() => {
  document.title = `StudentHub · ${totalEtudiants.value} étudiant(s)`
})

// ---------- Cycle de vie : état du réseau (TP4 – partie 4) ----------
const enLigne = ref(navigator.onLine)

// Définie avant les hooks
const actualiserReseau = () => {
  enLigne.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', actualiserReseau)
  window.addEventListener('offline', actualiserReseau)
})

onUnmounted(() => {
  window.removeEventListener('online', actualiserReseau)
  window.removeEventListener('offline', actualiserReseau)
})

// ---------- Fonctions appelées par les événements (emit) ----------
const changerVue = (vue) => {
  vueActive.value = vue
}

const ajouterEtudiant = (etudiant) => {
  if (!estAdmin.value) return // seul l'admin peut ajouter
  etudiants.value.push({ id: prochainId++, ...etudiant })
}

const supprimerEtudiant = (id) => {
  if (!estAdmin.value) return // seul l'admin peut supprimer
  etudiants.value = etudiants.value.filter((e) => e.id !== id)
  if (etudiantSelectionne.value && etudiantSelectionne.value.id === id) {
    etudiantSelectionne.value = null
  }
}

const selectionnerEtudiant = (etudiant) => {
  etudiantSelectionne.value = etudiant
}
</script>

<template>
  <!-- :class ajoute "clair"/"sombre", et "sans-session" quand personne n'est connecté -->
  <div class="app" :class="[theme, { 'sans-session': !utilisateur }]">

    <!-- Personne n'est connecté : page de connexion -->
    <LoginPage
      v-if="!utilisateur"
      :comptes="comptes"
      @connexion="connecter"
      @inscription="inscrire"
    />

    <!-- Utilisateur connecté : l'application -->
    <template v-else>
      <Sidebar :vue-active="vueActive" @changer-vue="changerVue" />

      <div class="contenu">
        <Header
          :titre="titre"
          :en-ligne="enLigne"
          :utilisateur="utilisateur"
          @deconnexion="deconnecter"
        />

        <main class="main">
          <!-- Vue 1 : Tableau de bord -->
          <Dashboard
            v-if="vueActive === 'dashboard'"
            :etudiants="etudiants"
            @changer-vue="changerVue"
          />

          <!-- Vue 2 : Gestion des étudiants -->
          <section v-else-if="vueActive === 'etudiants'">
            <h1 class="page-titre">{{ estAdmin ? 'Gestion des étudiants' : 'Liste des étudiants' }}</h1>
            <p v-if="estAdmin" class="page-sous-titre">Ajoutez, recherchez et consultez les étudiants inscrits.</p>
            <p v-else class="page-sous-titre">Consultation uniquement : seul l'administrateur peut modifier la liste.</p>

            <StudentStats />

            <div class="grille-etudiants" :class="{ 'sans-formulaire': !estAdmin && !etudiantSelectionne }">
              <div v-if="estAdmin || etudiantSelectionne" class="colonne">
                <!-- Le formulaire n'existe que pour l'admin -->
                <StudentForm v-if="estAdmin" @ajouter-etudiant="ajouterEtudiant" />

                <StudentCard
                  v-if="etudiantSelectionne"
                  :nom="etudiantSelectionne.nom"
                  :niveau="etudiantSelectionne.niveau"
                  :specialite="etudiantSelectionne.specialite"
                  :moyenne="etudiantSelectionne.moyenne"
                  @fermer="etudiantSelectionne = null"
                />
              </div>

              <StudentList
                :etudiants="etudiants"
                @supprimer-etudiant="supprimerEtudiant"
                @selectionner-etudiant="selectionnerEtudiant"
              />
            </div>
          </section>

          <!-- Vue 3 : Utilisateurs (administrateur uniquement) -->
          <UserManager
            v-else-if="vueActive === 'utilisateurs' && estAdmin"
            :comptes="comptes"
            :id-connecte="utilisateur.id"
            @ajouter-compte="ajouterCompte"
            @supprimer-compte="supprimerCompte"
          />
        </main>

        <Footer />
      </div>
    </template>
  </div>
</template>

<style scoped>
.app {
  display: grid;
  grid-template-columns: 250px 1fr;
  min-height: 100vh;
  background: var(--bg);
  color: var(--text);
}

/* Page de connexion : pas de grille sidebar | contenu */
.app.sans-session {
  display: block;
}

.contenu {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.main {
  flex: 1;
  padding: 28px;
}

.grille-etudiants {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 20px;
  align-items: start;
}

.grille-etudiants.sans-formulaire {
  grid-template-columns: 1fr;
}

.colonne {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Tablette */
@media (max-width: 1100px) {
  .grille-etudiants {
    grid-template-columns: 1fr;
  }
}

/* Tablette et mobile : la sidebar passe en haut */
@media (max-width: 900px) {
  .app {
    grid-template-columns: 1fr;
  }
}

/* Mobile */
@media (max-width: 600px) {
  .main {
    padding: 16px;
  }
}
</style>
