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

// Pages (modules)
import Dashboard from './components/dashboard/Dashboard.vue'
import EspaceEtudiant from './components/espace/EspaceEtudiant.vue'
import CoursPage from './components/cours/CoursPage.vue'
import NotesPage from './components/notes/NotesPage.vue'
import AbsencesPage from './components/absences/AbsencesPage.vue'
import EmploiPage from './components/emploi/EmploiPage.vue'
import AnnoncesPage from './components/annonces/AnnoncesPage.vue'
import ProfilPage from './components/profil/ProfilPage.vue'

// Fenêtre de confirmation et notifications
import ConfirmDialog from './components/commun/ConfirmDialog.vue'
import Notifications from './components/commun/Notifications.vue'

// Module étudiants
import StudentForm from './components/etudiants/StudentForm.vue'
import StudentList from './components/etudiants/StudentList.vue'
import StudentStats from './components/etudiants/StudentStats.vue'
import StudentCard from './components/etudiants/StudentCard.vue'

// Données
import { listeSauvegardee, nouvelId, aujourdhui, CLES } from './data/stockage.js'
import {
  etudiantsParDefaut,
  coursParDefaut,
  notesParDefaut,
  absencesParDefaut,
  seancesParDefaut,
  annoncesParDefaut
} from './data/donneesInitiales.js'
import { noteFinale, ponderationsParDefaut } from './data/resultats.js'

// ---------- Variables réactives (TP2) ----------
const titre = ref('StudentHub')

// Page affichée (sans Vue Router pour l'instant : prévu au TP5)
const vueActive = ref('dashboard')

// ---------- Notifications (« toasts ») ----------
const notifications = ref([])
let prochainIdNotification = 1

// Affiche un message pendant 3 secondes. type : 'succes', 'info' ou 'erreur'
const notifier = (texte, type = 'succes') => {
  const id = prochainIdNotification++
  notifications.value.push({ id, texte, type })
  setTimeout(() => retirerNotification(id), 3000)
}

const retirerNotification = (id) => {
  notifications.value = notifications.value.filter((n) => n.id !== id)
}

provide('notifier', notifier)

// ---------- Fenêtre de confirmation ----------
// null = fermée ; sinon { titre, message, texteBouton, danger, action }
const dialogue = ref(null)

// N'importe quel composant peut demander une confirmation :
// confirmer({ titre, message, texteBouton, action: () => { ... } })
const confirmer = (options) => {
  dialogue.value = options
}

const validerDialogue = () => {
  const action = dialogue.value.action
  dialogue.value = null
  action() // on exécute l'action seulement si l'utilisateur a confirmé
}

provide('confirmer', confirmer)

// ---------- Comptes utilisateurs (sauvegardés comme les étudiants) ----------
function chargerComptes() {
  try {
    const texte = localStorage.getItem(CLES.comptes)
    if (texte === null) return utilisateursParDefaut
    const donnees = JSON.parse(texte)
    return Array.isArray(donnees) ? donnees : utilisateursParDefaut
  } catch {
    return utilisateursParDefaut
  }
}

const comptes = ref(chargerComptes())

// Mise à jour des anciennes données : le compte étudiant de démonstration
// est lié à la fiche d'Ahmed Ben Ali (n°1) s'il n'a encore aucun lien
for (const compte of comptes.value) {
  if (compte.email === 'etudiant@studenthub.tn' && compte.etudiantId === undefined) {
    compte.etudiantId = 1
  }
}

let prochainIdCompte = Math.max(0, ...comptes.value.map((c) => c.id)) + 1

watch(comptes, (valeur) => {
  localStorage.setItem(CLES.comptes, JSON.stringify(valeur))
}, { deep: true })

// ---------- Connexion et rôles ----------
// Utilisateur connecté : null = personne (on affiche la page de connexion)
function chargerSession() {
  try {
    const session = JSON.parse(localStorage.getItem(CLES.session))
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
    localStorage.setItem(CLES.session, JSON.stringify(valeur))
  } else {
    localStorage.removeItem(CLES.session)
  }
}, { deep: true })

// Rôle calculé à partir de l'utilisateur (valeur dérivée)
const estAdmin = computed(() => utilisateur.value !== null && utilisateur.value.role === 'admin')

// Partagés avec les composants qui en ont besoin
provide('estAdmin', estAdmin)
provide('utilisateur', utilisateur)

const connecter = (compte) => {
  utilisateur.value = compte
  vueActive.value = 'dashboard'
  notifier(`Bienvenue ${compte.nom} !`, 'info')
}

const deconnecter = () => {
  utilisateur.value = null
  idSelectionne.value = null
  idEdition.value = null
  dialogue.value = null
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
  // Pas encore lié à une fiche : c'est la scolarité (admin) qui fera le lien
  const compte = creerCompte({ ...donnees, role: 'etudiant', etudiantId: null })
  connecter({ id: compte.id, nom: compte.nom, email: compte.email, role: compte.role })
}

// Page Utilisateurs : seul l'admin peut créer (étudiant ou admin) et supprimer
const ajouterCompte = (donnees) => {
  if (!estAdmin.value) return
  creerCompte(donnees)
  notifier(`Compte créé pour ${donnees.nom}.`)
}

const supprimerCompte = (id) => {
  if (!estAdmin.value || id === utilisateur.value.id) return // pas son propre compte
  comptes.value = comptes.value.filter((c) => c.id !== id)
  notifier('Compte supprimé.')
}

// Lier (ou délier avec null) un compte étudiant à une fiche étudiant
const lierCompte = ({ compteId, etudiantId }) => {
  if (!estAdmin.value) return
  const compte = comptes.value.find((c) => c.id === compteId)
  if (compte && compte.role === 'etudiant') {
    compte.etudiantId = etudiantId
    notifier(etudiantId ? `Compte de ${compte.nom} lié à sa fiche.` : `Compte de ${compte.nom} délié.`)
  }
}

// ---------- Étudiants (persistance TP4 – partie 2) ----------
// Charger les étudiants sauvegardés (en gérant un JSON invalide)
function chargerEtudiants() {
  try {
    const texte = localStorage.getItem(CLES.etudiants)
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
  localStorage.setItem(CLES.etudiants, JSON.stringify(valeur))
}, { deep: true })

// ---------- Autres modules : même principe, regroupé dans listeSauvegardee() ----------
const cours = listeSauvegardee(CLES.cours, coursParDefaut)
const notes = listeSauvegardee(CLES.notes, notesParDefaut)
const absences = listeSauvegardee(CLES.absences, absencesParDefaut)
const seances = listeSauvegardee(CLES.seances, seancesParDefaut)
const annonces = listeSauvegardee(CLES.annonces, annoncesParDefaut)

// Mise à jour des anciennes données (avant DS / TP / Examen) :
// - un cours sans pourcentages reçoit ceux par défaut
// - une ancienne note unique devient DS = TP = Examen = cette note (la moyenne ne change pas)
for (const c of cours.value) {
  if (!c.ponderations) c.ponderations = { ...ponderationsParDefaut }
}
for (const n of notes.value) {
  if (n.note !== undefined) {
    n.ds = n.note
    n.tp = n.note
    n.examen = n.note
    delete n.note
  }
}

// ---------- Moyenne calculée à partir des notes ----------
// 1) Note finale de chaque matière = DS × % + TP × % + Examen × % (voir resultats.js)
// 2) Moyenne générale = moyenne des notes finales, pondérée par les coefficients des cours
// Si l'étudiant n'a encore aucune note finale complète, on garde sa moyenne initiale.
function moyenneDe(etudiant) {
  let somme = 0
  let totalCoefficients = 0
  for (const n of notes.value) {
    if (n.etudiantId !== etudiant.id) continue
    const c = cours.value.find((x) => x.id === n.coursId)
    const finale = noteFinale(n, c)
    if (finale === null) continue // matière pas encore complète
    const coefficient = c ? c.coefficient : 1
    somme += finale * coefficient
    totalCoefficients += coefficient
  }
  if (totalCoefficients === 0) return etudiant.moyenne
  return Math.round((somme / totalCoefficients) * 100) / 100
}

// Les étudiants avec leur moyenne à jour (c'est cette liste qu'on affiche partout)
const etudiantsCalcules = computed(() =>
  etudiants.value.map((e) => ({ ...e, moyenne: moyenneDe(e) }))
)

// ---------- Espace étudiant : la fiche liée au compte connecté ----------
// null si l'utilisateur est admin, ou si son compte n'est pas encore lié à une fiche
const etudiantConnecte = computed(() => {
  if (!utilisateur.value || utilisateur.value.role !== 'etudiant') return null
  const compte = comptes.value.find((c) => c.id === utilisateur.value.id)
  if (!compte || !compte.etudiantId) return null
  return etudiantsCalcules.value.find((e) => e.id === compte.etudiantId) || null
})

provide('etudiantConnecte', etudiantConnecte)

// Thème partagé avec provide/inject (TP3 – exercice 4), lui aussi sauvegardé
const theme = ref(localStorage.getItem(CLES.theme) === 'sombre' ? 'sombre' : 'clair')
provide('theme', theme)

watch(theme, (valeur) => {
  localStorage.setItem(CLES.theme, valeur)
})

// ---------- Fiche détaillée et modification ----------
const idSelectionne = ref(null) // étudiant affiché dans la fiche
const idEdition = ref(null) // étudiant en cours de modification

const etudiantSelectionne = computed(() =>
  etudiantsCalcules.value.find((e) => e.id === idSelectionne.value) || null
)

// Pour le formulaire on utilise l'étudiant d'origine (avec sa moyenne initiale)
const etudiantEnEdition = computed(() =>
  etudiants.value.find((e) => e.id === idEdition.value) || null
)

// Relevé de notes de l'étudiant sélectionné (pour la fiche)
const releveSelection = computed(() => {
  if (!etudiantSelectionne.value) return []
  return notes.value
    .filter((n) => n.etudiantId === etudiantSelectionne.value.id)
    .map((n) => {
      const c = cours.value.find((x) => x.id === n.coursId)
      return { id: n.id, matiere: c ? c.nom : 'Cours supprimé', coefficient: c ? c.coefficient : 1, note: noteFinale(n, c) }
    })
})

const absencesSelection = computed(() =>
  etudiantSelectionne.value
    ? absences.value.filter((a) => a.etudiantId === etudiantSelectionne.value.id).length
    : 0
)

// ---------- Statistiques calculées (computed) ----------
const totalEtudiants = computed(() => etudiantsCalcules.value.length)

const nombreAdmis = computed(() => etudiantsCalcules.value.filter((e) => e.moyenne >= 10).length)

// Valeur dérivée : on ne l'enregistre pas séparément (TP4 – partie 1)
const nombreAjournes = computed(() => totalEtudiants.value - nombreAdmis.value)

const moyenneGenerale = computed(() => {
  if (etudiantsCalcules.value.length === 0) return 0
  const somme = etudiantsCalcules.value.reduce((total, e) => total + e.moyenne, 0)
  return (somme / etudiantsCalcules.value.length).toFixed(2)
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

// ---------- Fonctions du module étudiants (appelées par emit) ----------
const changerVue = (vue) => {
  vueActive.value = vue
  idEdition.value = null
}

const ajouterEtudiant = (etudiant) => {
  if (!estAdmin.value) return // seul l'admin peut ajouter
  etudiants.value.push({ id: prochainId++, ...etudiant })
  notifier(`${etudiant.nom} a été ajouté(e).`)
}

const commencerModification = (id) => {
  idEdition.value = id
  idSelectionne.value = null
}

const modifierEtudiant = (donnees) => {
  if (!estAdmin.value) return
  const etudiant = etudiants.value.find((e) => e.id === donnees.id)
  if (etudiant) {
    Object.assign(etudiant, donnees) // modifie l'objet existant (le watch deep sauvegarde)
    notifier(`Fiche de ${etudiant.nom} enregistrée.`)
  }
  idEdition.value = null
}

const supprimerEtudiant = (id) => {
  if (!estAdmin.value) return // seul l'admin peut supprimer
  const supprime = etudiants.value.find((e) => e.id === id)
  etudiants.value = etudiants.value.filter((e) => e.id !== id)
  if (supprime) notifier(`${supprime.nom} a été supprimé(e).`)
  // On supprime aussi ses notes et ses absences, et on délie son compte
  notes.value = notes.value.filter((n) => n.etudiantId !== id)
  absences.value = absences.value.filter((a) => a.etudiantId !== id)
  for (const compte of comptes.value) {
    if (compte.etudiantId === id) compte.etudiantId = null
  }
  if (idSelectionne.value === id) idSelectionne.value = null
  if (idEdition.value === id) idEdition.value = null
}

const selectionnerEtudiant = (id) => {
  idSelectionne.value = id
}

// ---------- Données et actions partagées avec les autres modules ----------
// TP3 : "on peut fournir une fonction de modification plutôt que permettre une mutation directe"
provide('donnees', {
  etudiants: etudiantsCalcules,
  cours,
  notes,
  absences,
  seances,
  annonces
})

provide('actions', {
  // Cours
  ajouterCours(donnees) {
    if (!estAdmin.value) return
    cours.value.push({ id: nouvelId(cours.value), ...donnees })
    notifier(`Cours ${donnees.code} ajouté.`)
  },
  supprimerCours(id) {
    if (!estAdmin.value) return
    cours.value = cours.value.filter((c) => c.id !== id)
    notes.value = notes.value.filter((n) => n.coursId !== id)
    absences.value = absences.value.filter((a) => a.coursId !== id)
    seances.value = seances.value.filter((s) => s.coursId !== id)
    notifier('Cours supprimé, avec ses notes, absences et séances.')
  },

  // Notes : epreuve = 'ds', 'tp' ou 'examen' ; valeur null = effacer cette note
  enregistrerNote(etudiantId, coursId, epreuve, valeur) {
    if (!estAdmin.value) return
    const libelle = { ds: 'DS', tp: 'TP', examen: 'Examen' }[epreuve]
    let ligne = notes.value.find((n) => n.etudiantId === etudiantId && n.coursId === coursId)

    if (!ligne) {
      if (valeur === null) return
      notes.value.push({ id: nouvelId(notes.value), etudiantId, coursId, ds: null, tp: null, examen: null })
      ligne = notes.value[notes.value.length - 1]
    }

    ligne[epreuve] = valeur

    // Plus aucune note dans cette ligne : on la supprime
    if (ligne.ds === null && ligne.tp === null && ligne.examen === null) {
      notes.value = notes.value.filter((n) => n !== ligne)
    }

    if (valeur === null) notifier(`Note de ${libelle} effacée.`, 'info')
    else notifier(`${libelle} enregistré : ${valeur} / 20.`)
  },

  // Absences
  ajouterAbsence(donnees) {
    if (!estAdmin.value) return
    absences.value.push({ id: nouvelId(absences.value), ...donnees })
    notifier('Absence enregistrée.')
  },
  basculerJustification(id) {
    if (!estAdmin.value) return
    const absence = absences.value.find((a) => a.id === id)
    if (absence) {
      absence.justifiee = !absence.justifiee
      notifier(absence.justifiee ? 'Absence justifiée.' : 'Justification annulée.', 'info')
    }
  },
  supprimerAbsence(id) {
    if (!estAdmin.value) return
    absences.value = absences.value.filter((a) => a.id !== id)
    notifier('Absence supprimée.')
  },

  // Emploi du temps
  ajouterSeance(donnees) {
    if (!estAdmin.value) return
    seances.value.push({ id: nouvelId(seances.value), ...donnees })
    notifier(`Séance ajoutée le ${donnees.jour}.`)
  },
  supprimerSeance(id) {
    if (!estAdmin.value) return
    seances.value = seances.value.filter((s) => s.id !== id)
    notifier('Séance supprimée.')
  },

  // Annonces (la date est celle du jour)
  ajouterAnnonce(donnees) {
    if (!estAdmin.value) return
    annonces.value.push({ id: nouvelId(annonces.value), date: aujourdhui(), ...donnees })
    notifier('Annonce publiée.')
  },
  supprimerAnnonce(id) {
    if (!estAdmin.value) return
    annonces.value = annonces.value.filter((a) => a.id !== id)
    notifier('Annonce supprimée.')
  },

  // Profil : ces fonctions retournent un message d'erreur, ou '' si tout va bien
  modifierNom(nom) {
    if (!nom.trim()) return 'Le nom ne peut pas être vide.'
    const compte = comptes.value.find((c) => c.id === utilisateur.value.id)
    if (compte) compte.nom = nom.trim()
    utilisateur.value.nom = nom.trim()
    return ''
  },
  changerMotDePasse(ancien, nouveau) {
    const compte = comptes.value.find((c) => c.id === utilisateur.value.id)
    if (!compte || compte.motDePasse !== ancien) return 'Le mot de passe actuel est incorrect.'
    if (nouveau.length < 6) return 'Le nouveau mot de passe doit contenir au moins 6 caractères.'
    compte.motDePasse = nouveau
    return ''
  },

  // Remettre les données d'exemple (on garde le thème et la session)
  reinitialiser() {
    if (!estAdmin.value) return
    for (const cle of Object.values(CLES)) {
      if (cle !== CLES.theme && cle !== CLES.session) localStorage.removeItem(cle)
    }
    location.reload()
  }
})
</script>

<template>
  <!-- :class ajoute "clair"/"sombre", et "sans-session" quand personne n'est connecté -->
  <div class="app" :class="[theme, { 'sans-session': !utilisateur }]">

    <!-- Fenêtre de confirmation (v-if : elle n'existe que quand on l'ouvre) -->
    <ConfirmDialog
      v-if="dialogue"
      :titre="dialogue.titre"
      :message="dialogue.message"
      :texte-bouton="dialogue.texteBouton"
      :danger="dialogue.danger !== false"
      @confirmer="validerDialogue"
      @annuler="dialogue = null"
    />

    <!-- Notifications en bas à droite -->
    <Notifications :notifications="notifications" @fermer="retirerNotification" />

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
          <!-- Tableau de bord : général pour l'admin, personnel pour l'étudiant -->
          <Dashboard
            v-if="vueActive === 'dashboard' && estAdmin"
            :etudiants="etudiantsCalcules"
            @changer-vue="changerVue"
          />
          <EspaceEtudiant
            v-else-if="vueActive === 'dashboard'"
            @changer-vue="changerVue"
          />

          <!-- Gestion des étudiants (administrateur uniquement) -->
          <section v-else-if="vueActive === 'etudiants' && estAdmin">
            <h1 class="page-titre">{{ estAdmin ? 'Gestion des étudiants' : 'Liste des étudiants' }}</h1>
            <p v-if="estAdmin" class="page-sous-titre">Ajoutez, modifiez, recherchez et consultez les étudiants inscrits.</p>
            <p v-else class="page-sous-titre">Consultation uniquement : seul l'administrateur peut modifier la liste.</p>

            <StudentStats />

            <div class="grille-page" :class="{ pleine: !estAdmin && !etudiantSelectionne }">
              <div v-if="estAdmin || etudiantSelectionne" class="pile">
                <!-- Le formulaire n'existe que pour l'admin (ajout ou modification) -->
                <StudentForm
                  v-if="estAdmin"
                  :etudiant="etudiantEnEdition"
                  @ajouter-etudiant="ajouterEtudiant"
                  @modifier-etudiant="modifierEtudiant"
                  @annuler="idEdition = null"
                />

                <StudentCard
                  v-if="etudiantSelectionne"
                  :nom="etudiantSelectionne.nom"
                  :niveau="etudiantSelectionne.niveau"
                  :specialite="etudiantSelectionne.specialite"
                  :moyenne="etudiantSelectionne.moyenne"
                  :releve="releveSelection"
                  :nombre-absences="absencesSelection"
                  @fermer="idSelectionne = null"
                />
              </div>

              <StudentList
                :etudiants="etudiantsCalcules"
                @supprimer-etudiant="supprimerEtudiant"
                @selectionner-etudiant="selectionnerEtudiant"
                @modifier-etudiant="commencerModification"
              />
            </div>
          </section>

          <!-- Autres modules -->
          <CoursPage v-else-if="vueActive === 'cours'" />
          <NotesPage v-else-if="vueActive === 'notes'" />
          <AbsencesPage v-else-if="vueActive === 'absences'" />
          <EmploiPage v-else-if="vueActive === 'emploi'" />
          <AnnoncesPage v-else-if="vueActive === 'annonces'" />
          <ProfilPage v-else-if="vueActive === 'profil'" />

          <!-- Utilisateurs (administrateur uniquement) -->
          <UserManager
            v-else-if="vueActive === 'utilisateurs' && estAdmin"
            :comptes="comptes"
            :etudiants="etudiantsCalcules"
            :id-connecte="utilisateur.id"
            @ajouter-compte="ajouterCompte"
            @supprimer-compte="supprimerCompte"
            @lier-compte="lierCompte"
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
  grid-template-columns: 250px minmax(0, 1fr);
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

/* Tablette et mobile : la sidebar passe en haut */
@media (max-width: 900px) {
  .app {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* Mobile */
@media (max-width: 600px) {
  .main {
    padding: 16px;
  }
}
</style>
