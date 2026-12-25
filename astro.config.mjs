import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import starlight from '@astrojs/starlight';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://alhibb.github.io',
  base: '/agentconform-website',
  output: 'static',
  integrations: [
    starlight({
      title: 'AgentConform Docs',
      description: 'Documentation for AgentConform, evidence-driven evaluation of agent permission repairs.',
      disable404Route: true,
      favicon: '/favicon.svg',
      logo: {
        light: './src/assets/AgentConform.svg',
        dark: './src/assets/AgentConform-dark.svg',
        replacesTitle: true,
      },
      head: [
        {
          tag: 'script',
          content: `(function(){try{var k='agentconform-theme',s='starlight-theme',m=localStorage.getItem(k)||localStorage.getItem(s),d=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light',t=m==='dark'||m==='light'?m:d;document.documentElement.setAttribute('data-theme',t);localStorage.setItem(k,t);localStorage.setItem(s,t);new MutationObserver(function(){var c=document.documentElement.getAttribute('data-theme');if(c==='dark'||c==='light'){localStorage.setItem(k,c);localStorage.setItem(s,c);}}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});}catch(e){}})();`,
        },
      ],
      customCss: ['./src/styles/starlight-custom.css'],
      sidebar: [
        {
          label: 'Research Site',
          items: [
            { label: 'Overview', link: '/' },
            { label: 'Evidence Corpus', link: '/benchmarks' },
            { label: 'Permission Lab', link: '/lab' },
            { label: 'Formal Model', link: '/research/formal-model' },
          ],
        },
        {
          label: 'Getting Started',
          items: [
            { label: 'Overview & Quick Start', slug: 'docs' },
            { label: 'Prerequisites & Isolation', slug: 'docs/prerequisites' },
          ],
        },
        {
          label: 'Reproduction & Replay',
          items: [
            { label: 'Replay Recorded Evidence', slug: 'docs/replay' },
            { label: 'Runtime Reproduction', slug: 'docs/runtime' },
          ],
        },
        {
          label: 'Schema & Development',
          items: [
            { label: 'Evidence Schema v0.1', slug: 'docs/schema' },
            { label: 'Case Development Guide', slug: 'docs/case-development' },
            { label: 'Contributing & Security', slug: 'docs/contributing' },
          ],
        },
      ],
    }),
    react(),
    mdx(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': '/src',
      },
    },
  },
});
