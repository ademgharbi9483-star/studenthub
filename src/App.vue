<script setup>
import { ref, computed, provide, watch, watchEffect, onMounted, onUnmounted } from 'vue'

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

// Vue affichée : 'dashboard' ou 'etudiants' (sans Vue Router pour l'instant)
const vueActive = ref('dashboard')

// ---------- Persistance avec localStorage (TP4 – partie 2) ----------
const CLE_ETUDIANTS = 'studenthub-etudiants'
const CLE_THEME = 'studenthub-theme'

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
  etudiants.value.push({ id: prochainId++, ...etudiant })
}

const supprimerEtudiant = (id) => {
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
  <!-- :class="theme" ajoute la classe "clair" ou "sombre" -->
  <div class="app" :class="theme">
    <Sidebar :vue-active="vueActive" @changer-vue="changerVue" />

    <div class="contenu">
      <Header :titre="titre" :en-ligne="enLigne" />

      <main class="main">
        <!-- Vue 1 : Tableau de bord -->
        <Dashboard
          v-if="vueActive === 'dashboard'"
          :etudiants="etudiants"
          @changer-vue="changerVue"
        />

        <!-- Vue 2 : Gestion des étudiants -->
        <section v-else-if="vueActive === 'etudiants'">
          <h1 class="page-titre">Gestion des étudiants</h1>
          <p class="page-sous-titre">Ajoutez, recherchez et consultez les étudiants inscrits.</p>

          <StudentStats />

          <div class="grille-etudiants">
            <div class="colonne">
              <StudentForm @ajouter-etudiant="ajouterEtudiant" />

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
      </main>

      <Footer />
    </div>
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
