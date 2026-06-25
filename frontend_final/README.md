# InnoFaso – Frontend Surveillance Microbiologique

Interface Next.js 14 (App Router) pour la surveillance microbiologique de l'usine Plumpy'Nut InnoFaso,Ouagadougou.

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000)

## Structure

```
app/
  page.tsx               → Tableau de bord
  cartographie/page.tsx  → Cartographie de l'usine
  historique/page.tsx    → Historique des relevés
  alertes/page.tsx       → Centre d'alertes
  administration/page.tsx→ Administration & capteurs

components/
  Sidebar.tsx            → Navigation latérale
  Topbar.tsx             → En-tête
  KpiCard.tsx            → Carte indicateur
  ZoneMapPlaceholder.tsx → Carte des zones
  AlertsTable.tsx        → Tableau des alertes
  HistoryTable.tsx       → Tableau historique

styles/
  globals.css            → Thème sombre InnoFaso
```

## Prochaines étapes

- Connecter au backend MySQL via API REST
- Intégrer Recharts pour les graphiques de tendance
- Authentification (JWT ou NextAuth)
- Remplacer les données mock par les vraies données
