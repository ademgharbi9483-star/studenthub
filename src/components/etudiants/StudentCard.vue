<script setup>
import Panel from '../commun/Panel.vue'

// Fiche détaillée d'un étudiant (TP3 – exercice 1 : props)
const props = defineProps({
  nom: String,
  niveau: String,
  specialite: String,
  moyenne: Number,
  // Relevé de notes : [{ id, matiere, coefficient, note }]
  releve: {
    type: Array,
    default: () => []
  },
  nombreAbsences: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['fermer'])
</script>

<template>
  <!-- La classe "fiche" est transmise à l'élément racine de Panel -->
  <Panel class="fiche">
    <template #titre>🪪 Fiche étudiant</template>
    <template #actions>
      <button class="fermer" title="Fermer" @click="emit('fermer')">✕</button>
    </template>

    <div class="identite">
      <span class="avatar">{{ props.nom.charAt(0) }}</span>
      <div>
        <h2>{{ props.nom }}</h2>
        <p>{{ props.specialite }}</p>
      </div>
    </div>

    <ul class="infos">
      <li><span>Niveau</span><strong>{{ props.niveau }}</strong></li>
      <li><span>Moyenne</span><strong>{{ props.moyenne }} / 20</strong></li>
      <li>
        <span>Statut</span>
        <span v-if="props.moyenne >= 10" class="badge badge-succes">Admis</span>
        <span v-else class="badge badge-danger">Ajourné</span>
      </li>
      <li><span>Absences</span><strong>{{ props.nombreAbsences }}</strong></li>
    </ul>

    <h4 class="releve-titre">Relevé de notes</h4>
    <p v-if="props.releve.length === 0" class="releve-vide">Aucune note pour le moment (moyenne initiale utilisée).</p>
    <ul v-else class="releve">
      <li v-for="ligne in props.releve" :key="ligne.id">
        <span>{{ ligne.matiere }} <small>coef. {{ ligne.coefficient }}</small></span>
        <!-- note = note finale de la matière (null tant que DS / TP / Examen ne sont pas tous saisis) -->
        <strong v-if="ligne.note !== null" :class="ligne.note >= 10 ? 'ok' : 'ko'">{{ ligne.note }}</strong>
        <small v-else>en attente</small>
      </li>
    </ul>
  </Panel>
</template>

<style scoped>
.fiche {
  border-top: 4px solid var(--primary);
}

.fermer {
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 1rem;
  cursor: pointer;
}

.identite {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-bottom: 16px;
}

.identite h2 {
  font-size: 1.15rem;
}

.identite p {
  color: var(--muted);
}

.avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: var(--primary);
  color: #ffffff;
  font-size: 1.4rem;
  font-weight: 700;
}

.infos {
  list-style: none;
}

.infos li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-top: 1px solid var(--border);
}

.infos li span:first-child {
  color: var(--muted);
}

.releve-titre {
  margin: 16px 0 8px;
  font-size: 0.9rem;
}

.releve-vide {
  color: var(--muted);
  font-size: 0.85rem;
}

.releve {
  list-style: none;
}

.releve li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 7px 0;
  font-size: 0.88rem;
  border-top: 1px dashed var(--border);
}

.releve small {
  color: var(--muted);
}

.ok {
  color: var(--success);
}

.ko {
  color: var(--danger);
}
</style>
