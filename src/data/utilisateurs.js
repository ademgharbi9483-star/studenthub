// Comptes de départ (frontend uniquement).
// Les nouveaux comptes sont ajoutés dans le localStorage par App.vue.
// ⚠️ Ce n'est pas une vraie sécurité : tout est visible dans le navigateur.
// Dans une vraie application, la vérification se fait sur un serveur (backend)
// et les mots de passe sont chiffrés dans une base de données.

export const utilisateursParDefaut = [
  {
    id: 1,
    nom: 'Service Scolarité',
    email: 'admin@studenthub.tn',
    motDePasse: 'admin123',
    role: 'admin'
  },
  {
    id: 2,
    nom: 'Ahmed Ben Ali',
    email: 'etudiant@studenthub.tn',
    motDePasse: 'etudiant123',
    role: 'etudiant',
    etudiantId: 1 // compte lié à la fiche étudiant n°1 (Ahmed Ben Ali)
  }
]

// Libellés affichés pour chaque rôle
export const libellesRoles = {
  admin: 'Administrateur',
  etudiant: 'Étudiant'
}

// Vérifie un nouveau compte avant de le créer.
// Retourne un message d'erreur, ou '' si tout est correct.
// Utilisée par l'inscription (LoginPage) ET par la page Utilisateurs (admin).
export function verifierNouveauCompte(donnees, comptes) {
  const email = donnees.email.trim().toLowerCase()

  if (!donnees.nom.trim() || !email || !donnees.motDePasse) {
    return 'Tous les champs sont obligatoires.'
  }
  if (!email.includes('@') || !email.includes('.')) {
    return "L'adresse email n'est pas valide."
  }
  if (donnees.motDePasse.length < 6) {
    return 'Le mot de passe doit contenir au moins 6 caractères.'
  }
  if (comptes.some((c) => c.email === email)) {
    return 'Un compte existe déjà avec cet email.'
  }
  return ''
}
