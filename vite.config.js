
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],

  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules\/(react|react-dom|scheduler)\//,
            },
            {
              name: 'firebase-vendor',
              test: /node_modules\/@?firebase\//,
            },
            {
              name: 'framer-vendor',
              test: /node_modules\/framer-motion\//,
            },
            {
              name: 'router-vendor',
              test: /node_modules\/react-router-dom\//,
            },
          ],
        },
      },
    },
  },
})
