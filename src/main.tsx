import React from 'react'
import ReactDOM from 'react-dom/client'

import App from './App.tsx'
import { MODULE } from './module'

import './index.css'

document.title = MODULE.title

// AWOS 신UI 직각 정돈 — 앱(newUi.ts)처럼 폰이 아닌 기기에만 건다
{
  const shortSide = Math.min(window.screen?.width ?? 0, window.screen?.height ?? 0)
  const phone = window.matchMedia?.('(pointer: coarse)').matches && shortSide > 0 && shortSide < 600
  document.documentElement.classList.toggle('awos-square', !phone)
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
