// Comptes de DÉMONSTRATION (frontend uniquement).
// ⚠️ Ce n'est pas une vraie sécurité : ce fichier est visible dans le navigateur.
// Dans une vraie application, la vérification se fait sur un serveur (backend)
// et les mots de passe sont chiffrés dans une base de données.

export const utilisateurs = [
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
    role: 'etudiant'
  }
]

// Libellés affichés pour chaque rôle
export const libellesRoles = {
  admin: 'Administrateur',
  etudiant: 'Étudiant'
}
