// 만든 화면을 여기에 올린다. 올리지 않은 메뉴는 자리 화면("준비 중")이 뜬다.
// 열쇠는 "묶음 id/화면 id" — menu.ts 에 적힌 이름 그대로.
import { lazy } from 'react'
import type React from 'react'

const phak = lazy(() => import('./features/ppl/PhakChapter'))
const g1000 = lazy(() => import('./features/g1000/G1000Trainer'))

export const SCREENS: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  // PPL 이론과정 — 한국어 교재가 있는 장만 올린다(public/courses/ppl/phak-XX.html)
  'ppl/ch02': phak,
  'ppl/ch03': phak,
  'ppl/ch04': phak,
  'ppl/ch05': phak,
  'ppl/ch06': phak,
  'ppl/ch07': phak,
  'ppl/ch08': phak,
  'ppl/ch09': phak,
  'ppl/ch10': phak,
  'ppl/ch11': phak,
  'ppl/ch12': phak,
  'ppl/ch13': phak,
  'ppl/ch14': phak,
  'ppl/ch15': phak,
  'ppl/ch16': phak,
  'ppl/ch17': phak,
  // G1000 과제(Fix-to-Fix · Holding Entry · 래디얼 인터셉트 · DME Arc · 통합 과제)는 트레이너 안에서 고른다
  'g1000/pfd': g1000,
  'g1000/fix-to-fix': g1000,
  'g1000/holding-entry': g1000,
  'g1000/radial': g1000,
  'g1000/dme-arc': g1000,
  'g1000/task': g1000,
  'local/airport': lazy(() => import('./features/local/rkpd/AirportTrainer')),
}
