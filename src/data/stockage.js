import { ref, watch } from 'vue'

// Crée une liste réactive sauvegardée dans le localStorage.
// C'est exactement ce qu'on a écrit pour les étudiants au TP4 (charger + ref + watch),
// regroupé dans une fonction pour pouvoir le réutiliser pour chaque module.
export function listeSauvegardee(cle, valeursParDefaut) {
  function charger() {
    try {
      const texte = localStorage.getItem(cle)
      if (texte === null) return copier(valeursParDefaut) // premier lancement
      const donnees = JSON.parse(texte)
      return Array.isArray(donnees) ? donnees : copier(valeursParDefaut)
    } catch {
      return copier(valeursParDefaut) // JSON invalide
    }
  }

  const liste = ref(charger())

  watch(liste, (valeur) => {
    localStorage.setItem(cle, JSON.stringify(valeur))
  }, { deep: true })

  return liste
}

// Copie indépendante (pour ne jamais modifier les données par défaut)
function copier(valeur) {
  return JSON.parse(JSON.stringify(valeur))
}

// Prochain identifiant libre d'une liste : le plus grand id + 1
export function nouvelId(liste) {
  return Math.max(0, ...liste.map((element) => element.id)) + 1
}

// Date du jour au format AAAA-MM-JJ (utilisée pour les annonces et absences)
export function aujourdhui() {
  return new Date().toISOString().slice(0, 10)
}

// Affiche une date AAAA-MM-JJ en français : 2026-11-25 → 25/11/2026
export function formaterDate(date) {
  const [annee, mois, jour] = date.split('-')
  return `${jour}/${mois}/${annee}`
}

// Toutes les clés utilisées par l'application (pour la réinitialisation)
export const CLES = {
  etudiants: 'studenthub-etudiants',
  comptes: 'studenthub-comptes',
  session: 'studenthub-session',
  theme: 'studenthub-theme',
  cours: 'studenthub-cours',
  notes: 'studenthub-notes',
  absences: 'studenthub-absences',
  seances: 'studenthub-seances',
  annonces: 'studenthub-annonces'
}
