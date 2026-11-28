// Mention selon une note sur 20 (utilisée par la page Notes et l'espace étudiant)
export function mention(note) {
  if (note === null) return { texte: 'Non saisie', classe: '' }
  if (note >= 16) return { texte: 'Très bien', classe: 'badge-succes' }
  if (note >= 14) return { texte: 'Bien', classe: 'badge-succes' }
  if (note >= 12) return { texte: 'Assez bien', classe: 'badge-info' }
  if (note >= 10) return { texte: 'Passable', classe: 'badge-alerte' }
  return { texte: 'Ajourné', classe: 'badge-danger' }
}
