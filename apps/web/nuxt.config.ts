import tailwindcss from '@tailwindcss/vite';

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  // Кабинет на localStorage: SPA, чтобы SSR-пустой Pinia payload не затирал infoday:* после F5.
  ssr: false,
  devtools: { enabled: false },
  modules: ['@pinia/nuxt'],
  css: ['~/assets/css/main.css'],
  vite: {
    plugins: [tailwindcss()],
  },
  runtimeConfig: {
    public: {
      // NUXT_PUBLIC_API_BASE / NUXT_PUBLIC_SITE_URL из apps/web/.env
      apiBase: '',
      siteUrl: '',
    },
  },
});
