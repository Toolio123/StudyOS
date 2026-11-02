import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({plugins:[VitePWA({registerType:'prompt',includeAssets:['icon.svg'],manifest:{name:'StudyOS',short_name:'StudyOS',description:'Dein lokales Lernsystem',lang:'de',start_url:'/',display:'standalone',background_color:'#111923',theme_color:'#111923',icons:[{src:'/icon.svg',sizes:'any',type:'image/svg+xml',purpose:'any'}]},workbox:{globPatterns:['**/*.{js,css,html,svg,png,ico,webmanifest}'],navigateFallback:'index.html'}})]});
