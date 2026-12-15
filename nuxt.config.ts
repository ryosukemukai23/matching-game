// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@pinia/nuxt'],
  css: ['98.css', '~/assets/css/main.css'],
  // 98.css contains `@media(not(hover))`, which lightningcss rejects when minifying.
  vite: { build: { cssMinify: 'esbuild' } },
  app: {
    baseURL: '/matching_game/',
    head: {
      htmlAttrs: { lang: 'ja' },
      title: 'MATCHING GAME',
      link: [{ rel: 'icon', type: 'image/png', href: 'icons8-ace-of-diamonds-50.png' }],
    },
  },
})
