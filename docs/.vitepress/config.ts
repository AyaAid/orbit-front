import { defineConfig } from 'vitepress';

export default defineConfig({
  lang: 'fr-FR',
  title: 'Orbit Front',
  description: "Documentation de l'interface Orbit",
  markdown: { breaks: true },
  themeConfig: {
    nav: [
      { text: 'Accueil', link: '/' },
      { text: 'Démarrage', link: '/getting-started' },
    ],
    sidebar: [
      {
        text: 'Guide',
        items: [{ text: 'Démarrage', link: '/getting-started' }],
      },
      {
        text: 'Fonctionnalités',
        items: [
          { text: "Écran d'accueil", link: '/features/home' },
          { text: 'Client API', link: '/features/api-client' },
        ],
      },
    ],
  },
});
