// ---------- Les trois épreuves d'une matière ----------
export const epreuves = [
  { cle: 'ds', libelle: 'DS' },
  { cle: 'tp', libelle: 'TP' },
  { cle: 'examen', libelle: 'Examen' }
]

// Pourcentages par défaut d'un cours (le total doit faire 100)
export const ponderationsParDefaut = { ds: 20, tp: 20, examen: 60 }
export const ponderationsSansTP = { ds: 30, tp: 0, examen: 70 }

// Pourcentages d'un cours (les anciens cours n'en ont pas : on prend ceux par défaut)
export function ponderationsDe(cours) {
  return cours && cours.ponderations ? cours.ponderations : ponderationsParDefaut
}

// Épreuves réellement évaluées dans ce cours (pourcentage > 0)
export function epreuvesDuCours(cours) {
  const p = ponderationsDe(cours)
  return epreuves.filter((e) => p[e.cle] > 0)
}

// Note finale d'une matière = DS × % + TP × % + Examen × %
// Retourne null tant qu'une épreuve évaluée n'a pas de note
export function noteFinale(note, cours) {
  if (!note) return null
  const p = ponderationsDe(cours)
  let total = 0
  for (const e of epreuves) {
    if (p[e.cle] === 0) continue // épreuve non évaluée dans ce cours
    const valeur = note[e.cle]
    if (valeur === null || valeur === undefined) return null // note manquante
    total += (valeur * p[e.cle]) / 100
  }
  return Math.round(total * 100) / 100
}

// Mention selon une note sur 20 (utilisée par la page Notes et l'espace étudiant)
export function mention(note) {
  if (note === null) return { texte: 'En attente', classe: '' }
  if (note >= 16) return { texte: 'Très bien', classe: 'badge-succes' }
  if (note >= 14) return { texte: 'Bien', classe: 'badge-succes' }
  if (note >= 12) return { texte: 'Assez bien', classe: 'badge-info' }
  if (note >= 10) return { texte: 'Passable', classe: 'badge-alerte' }
  return { texte: 'Ajourné', classe: 'badge-danger' }
}
