<!--
  Panel.vue – composant réutilisable avec des slots (TP4 – partie 5)
  • slot nommé "titre"   : le titre du panneau (valeur par défaut : "Sans titre")
  • slot nommé "actions" : boutons ou champs à droite du titre (optionnel)
  • slot par défaut      : le contenu du panneau
-->
<template>
  <section class="card panel">
    <div class="panel-entete">
      <h3 class="card-titre"><slot name="titre">Sans titre</slot></h3>
      <slot name="actions" />
    </div>
    <slot />
  </section>
</template>

<style scoped>
.panel-entete {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}

.panel-entete h3 {
  margin-bottom: 0;
}
</style>
