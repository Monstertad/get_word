// Vite 번들러 설정 파일.
// Vite는 개발 서버(npm run dev)와 프로덕션 빌드(npm run build)를 담당함.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // @vitejs/plugin-react: JSX 문법을 브라우저가 이해하는 JS로 변환해주는 플러그인.
  // 이 플러그인이 없으면 .jsx 파일을 처리할 수 없음.
  plugins: [react()],
});
