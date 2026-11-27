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
      description: 'Documentation for AgentConform — evidence-driven evaluation of agent permission repairs.',
      disable404Route: true,
      logo: {
        light: './src/assets/AgentConform.svg',
        dark: './src/assets/AgentConform-dark.svg',
        replacesTitle: true,
      },
      customCss: ['./src/styles/starlight-custom.css'],
      sidebar: [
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
