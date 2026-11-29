// Données d'exemple utilisées au tout premier lancement de StudentHub.
// Ensuite, tout est sauvegardé dans le localStorage du navigateur.

export const niveaux = ['L1', 'L2', 'L3', 'M1', 'M2']

export const jours = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi']

export const creneaux = ['08:30 – 10:00', '10:10 – 11:40', '11:50 – 13:20', '14:00 – 15:30', '15:40 – 17:10']

export const typesSeance = ['Cours', 'TD', 'TP']

export const typesAnnonce = ['Examens', 'Projet', 'Événement', 'Administration']

// ---------- Étudiants ----------
// "moyenne" = moyenne de départ, utilisée seulement si l'étudiant n'a encore aucune note
export const etudiantsParDefaut = [
  { id: 1, nom: 'Ahmed Ben Ali', specialite: 'Génie Logiciel', niveau: 'L3', moyenne: 14.5 },
  { id: 2, nom: 'Sarra Trabelsi', specialite: 'Informatique', niveau: 'L2', moyenne: 16.25 },
  { id: 3, nom: 'Mohamed Jaziri', specialite: 'Réseaux', niveau: 'L3', moyenne: 9.5 },
  { id: 4, nom: 'Ines Mansouri', specialite: 'Multimédia', niveau: 'L1', moyenne: 12 },
  { id: 5, nom: 'Youssef Hammami', specialite: 'Génie Logiciel', niveau: 'M1', moyenne: 8.75 }
]

// ---------- Cours (matières) ----------
// Un étudiant suit les cours de son niveau.
// ponderations = pourcentage du DS, du TP et de l'examen dans la note finale (total = 100).
// Un cours sans TP a tp: 0.
const avecTP = { ds: 20, tp: 20, examen: 60 }
const sansTP = { ds: 30, tp: 0, examen: 70 }

export const coursParDefaut = [
  { id: 1, code: 'INF301', nom: 'Framework Vue.js', enseignant: 'Dr. Karim Haddad', niveau: 'L3', credits: 4, coefficient: 2, ponderations: avecTP },
  { id: 2, code: 'INF302', nom: 'Bases de données avancées', enseignant: 'Mme Leila Ayari', niveau: 'L3', credits: 4, coefficient: 2, ponderations: avecTP },
  { id: 3, code: 'INF303', nom: 'Génie logiciel', enseignant: 'M. Nabil Chaabane', niveau: 'L3', credits: 3, coefficient: 1.5, ponderations: sansTP },
  { id: 4, code: 'INF201', nom: 'Programmation orientée objet', enseignant: 'Mme Rim Ben Salah', niveau: 'L2', credits: 4, coefficient: 2, ponderations: avecTP },
  { id: 5, code: 'INF202', nom: 'Réseaux informatiques', enseignant: 'M. Sami Mejri', niveau: 'L2', credits: 3, coefficient: 1.5, ponderations: sansTP },
  { id: 6, code: 'INF101', nom: 'Algorithmique et structures de données', enseignant: 'Mme Amel Toumi', niveau: 'L1', credits: 5, coefficient: 2, ponderations: sansTP },
  { id: 7, code: 'INF102', nom: 'Programmation C', enseignant: 'M. Hatem Jlassi', niveau: 'L1', credits: 4, coefficient: 2, ponderations: avecTP },
  { id: 8, code: 'INF401', nom: 'Architecture logicielle', enseignant: 'Dr. Karim Haddad', niveau: 'M1', credits: 4, coefficient: 2, ponderations: sansTP },
  { id: 9, code: 'INF402', nom: 'Intelligence artificielle', enseignant: 'Dr. Olfa Zribi', niveau: 'M1', credits: 4, coefficient: 2, ponderations: avecTP }
]

// ---------- Notes (sur 20) ----------
// Une ligne par étudiant et par cours, avec les trois épreuves (null = pas encore saisie)
export const notesParDefaut = [
  { id: 1, etudiantId: 1, coursId: 1, ds: 14, tp: 16, examen: 15 },
  { id: 2, etudiantId: 1, coursId: 2, ds: 13, tp: 15, examen: 14 },
  { id: 3, etudiantId: 1, coursId: 3, ds: 15, tp: null, examen: 14 },
  { id: 4, etudiantId: 3, coursId: 1, ds: 11, tp: 12, examen: 9 },
  { id: 5, etudiantId: 3, coursId: 2, ds: 9, tp: 10, examen: 8 },
  { id: 6, etudiantId: 3, coursId: 3, ds: 10, tp: null, examen: 10 },
  { id: 7, etudiantId: 2, coursId: 4, ds: 16, tp: 18, examen: 16 },
  { id: 8, etudiantId: 2, coursId: 5, ds: 15, tp: null, examen: 16.5 },
  { id: 9, etudiantId: 4, coursId: 6, ds: 13, tp: null, examen: 11.5 },
  { id: 10, etudiantId: 4, coursId: 7, ds: 12, tp: 14, examen: 12 },
  { id: 11, etudiantId: 5, coursId: 8, ds: 10, tp: null, examen: 8.5 },
  { id: 12, etudiantId: 5, coursId: 9, ds: 9, tp: 11, examen: 8 }
]

// ---------- Absences ----------
export const absencesParDefaut = [
  { id: 1, etudiantId: 3, coursId: 2, date: '2026-11-04', justifiee: false },
  { id: 2, etudiantId: 3, coursId: 1, date: '2026-11-11', justifiee: false },
  { id: 3, etudiantId: 3, coursId: 3, date: '2026-11-18', justifiee: true },
  { id: 4, etudiantId: 5, coursId: 9, date: '2026-11-12', justifiee: false },
  { id: 5, etudiantId: 4, coursId: 7, date: '2026-11-06', justifiee: true },
  { id: 6, etudiantId: 1, coursId: 2, date: '2026-11-20', justifiee: false }
]

// ---------- Emploi du temps ----------
// jour = un élément de "jours", creneau = position dans "creneaux" (0 = 08:30)
export const seancesParDefaut = [
  { id: 1, coursId: 1, jour: 'Lundi', creneau: 0, salle: 'Labo 2', type: 'TP' },
  { id: 2, coursId: 1, jour: 'Mercredi', creneau: 1, salle: 'Amphi A', type: 'Cours' },
  { id: 3, coursId: 2, jour: 'Lundi', creneau: 1, salle: 'Salle 12', type: 'Cours' },
  { id: 4, coursId: 2, jour: 'Jeudi', creneau: 3, salle: 'Labo 1', type: 'TP' },
  { id: 5, coursId: 3, jour: 'Mardi', creneau: 0, salle: 'Salle 8', type: 'Cours' },
  { id: 6, coursId: 3, jour: 'Vendredi', creneau: 2, salle: 'Salle 8', type: 'TD' },
  { id: 7, coursId: 4, jour: 'Lundi', creneau: 0, salle: 'Salle 5', type: 'Cours' },
  { id: 8, coursId: 4, jour: 'Mercredi', creneau: 3, salle: 'Labo 3', type: 'TP' },
  { id: 9, coursId: 5, jour: 'Mardi', creneau: 1, salle: 'Salle 6', type: 'Cours' },
  { id: 10, coursId: 6, jour: 'Lundi', creneau: 2, salle: 'Amphi B', type: 'Cours' },
  { id: 11, coursId: 6, jour: 'Jeudi', creneau: 0, salle: 'Salle 3', type: 'TD' },
  { id: 12, coursId: 7, jour: 'Mardi', creneau: 3, salle: 'Labo 4', type: 'TP' },
  { id: 13, coursId: 8, jour: 'Mercredi', creneau: 0, salle: 'Salle 14', type: 'Cours' },
  { id: 14, coursId: 9, jour: 'Jeudi', creneau: 1, salle: 'Salle 14', type: 'Cours' },
  { id: 15, coursId: 9, jour: 'Samedi', creneau: 0, salle: 'Labo 2', type: 'TP' }
]

// ---------- Annonces ----------
export const annoncesParDefaut = [
  {
    id: 1,
    titre: 'Début des examens du semestre 1',
    contenu: "Les examens commencent le 5 janvier. Le calendrier détaillé est affiché au département.",
    type: 'Examens',
    date: '2026-11-25'
  },
  {
    id: 2,
    titre: 'Date limite de dépôt des projets Vue.js',
    contenu: 'Les projets doivent être déposés sur GitHub avant le 20 décembre, avec un README.',
    type: 'Projet',
    date: '2026-11-20'
  },
  {
    id: 3,
    titre: 'Journée portes ouvertes de la faculté',
    contenu: 'Présentation des formations et des clubs le 12 décembre de 9h à 16h.',
    type: 'Événement',
    date: '2026-11-15'
  }
]
