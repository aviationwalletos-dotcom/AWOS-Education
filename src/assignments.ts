// 관리자가 사용자에게 배정한 교육과정.
// 지금은 예시 배정이다 — AWOS 와 연동하면 이 목록을 서버(기관 관리자의 배정)에서 받아 온다.
// unit 의 key 는 progress.ts 에 저장되는 열쇠, to 는 그 단위를 여는 주소.
import { MENU } from './menu'
import { SCREENS } from './screens'
import type { SectionId } from './shell/types'

export interface AssignedUnit {
  key: string
  label: string
  to: string
}

export interface AssignedCourse {
  id: string
  section: SectionId
  title: string
  desc: string
  /** 배정한 사람 · 기한(연동 전에는 예시) */
  by: string
  due: string | null
  units: AssignedUnit[]
}

const ppl = MENU.find((g) => g.id === 'ppl')!

export const ASSIGNED: AssignedCourse[] = [
  {
    id: 'ppl-theory',
    section: 'theory',
    title: 'PPL 이론과정',
    desc: 'PHAK 장별 교재 — 이론 단계와 예제',
    by: '교육원 관리자',
    due: null,
    units: ppl.items.filter((it) => SCREENS[`ppl/${it.id}`]).map((it) => ({ key: `ppl/${it.id}`, label: it.label, to: `/ppl/${it.id}` })),
  },
  {
    id: 'rkpd-chart',
    section: 'chart',
    title: '정석비행장 차트 해독',
    desc: 'AD Chart와 3D 비행장으로 표지 · 시설 읽기',
    by: '교육원 관리자',
    due: null,
    units: [{ key: 'local/airport', label: '비행장 · 장주 (표지 · 시설)', to: '/local/airport' }],
  },
  {
    id: 'g1000-procedure',
    section: 'procedure',
    title: 'G1000 절차 연습',
    desc: 'Fix-to-Fix · Holding · 래디얼 인터셉트 · DME Arc',
    by: '교육원 관리자',
    due: null,
    units: [
      { key: 'g1000/pfd', label: 'PFD 기본 조작', to: '/g1000/pfd' },
      { key: 'g1000/fix-to-fix', label: 'Fix-to-Fix', to: '/g1000/fix-to-fix' },
      { key: 'g1000/holding-entry', label: 'Holding Entry', to: '/g1000/holding-entry' },
      { key: 'g1000/radial', label: '래디얼 인터셉트', to: '/g1000/radial' },
      { key: 'g1000/dme-arc', label: 'DME Arc', to: '/g1000/dme-arc' },
      { key: 'g1000/task', label: '통합 과제', to: '/g1000/task' },
    ],
  },
]
