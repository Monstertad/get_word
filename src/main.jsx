// React 앱의 실제 진입점(entry point).
// index.html의 <div id="root">에 React 컴포넌트 트리를 연결하는 역할.

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// document.getElementById('root'): index.html의 <div id="root">를 찾음.
// createRoot(...).render(...): React가 해당 DOM 노드를 제어하도록 등록하고 렌더링 시작.
createRoot(document.getElementById('root')).render(
  // StrictMode: 개발 환경에서만 동작. 잠재적 문제(부작용, deprecated API 사용 등)를 콘솔에 경고해줌.
  // 프로덕션 빌드에서는 아무 영향 없음.
  <StrictMode>
    <App />
  </StrictMode>
);
