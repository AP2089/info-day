<script setup lang="ts">
const config = useRuntimeConfig();
const siteUrl = computed(() => String(config.public.siteUrl || '').replace(/\/$/, ''));

const title = 'InfoDay — персональный кабинет дня';
const description =
  'Персональная страница InfoDay: привычки, календарь, новости и развлечения на выбранный день.';

const absolute = (path: string) => (siteUrl.value ? `${siteUrl.value}${path}` : path);

useHead({
  htmlAttrs: { lang: 'ru' },
  title,
  titleTemplate: (chunk) => (chunk && chunk !== title ? `${chunk} · InfoDay` : title),
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'description', content: description },
    { name: 'robots', content: 'index, follow' },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:type', content: 'website' },
    { property: 'og:locale', content: 'ru_RU' },
    { property: 'og:image', content: absolute('/og-image.png') },
    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: absolute('/og-image.png') },
  ],
  link: [
    { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
    { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
    ...(siteUrl.value ? [{ rel: 'canonical', href: `${siteUrl.value}/` }] : []),
  ],
});
</script>

<template>
  <div class="min-h-screen bg-slate-100 text-slate-900">
    <NuxtPage />
    <ToastHost />
  </div>
</template>
