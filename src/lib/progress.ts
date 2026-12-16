// 학습 진도 — 지금은 이 기기(브라우저)에만 저장한다. AWOS 와 연동하면 여기만 서버 저장으로 바꾼다.
const PREFIX = 'awos-edu:progress:'

export interface Progress {
  /** 본 단위(슬라이드 번호 · 표지 id 등) */
  seen: string[]
  /** 전체 단위 수(열어 봐야 알 수 있는 것은 처음 열 때 기록) */
  total: number
  /** 마지막으로 본 때(ms) */
  at: number
}

export function readProgress(key: string): Progress | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    if (!raw) return null
    const p = JSON.parse(raw) as Progress
    return Array.isArray(p.seen) && typeof p.total === 'number' ? p : null
  } catch {
    return null
  }
}

/** unit 하나를 봤다고 적는다 */
export function markSeen(key: string, unit: string, total: number): void {
  try {
    const cur = readProgress(key)
    const seen = new Set(cur?.seen ?? [])
    seen.add(unit)
    window.localStorage.setItem(PREFIX + key, JSON.stringify({ seen: [...seen], total, at: Date.now() } satisfies Progress))
  } catch {
    // 저장이 막힌 환경(사생활 보호 모드 등)에서는 진도만 안 남는다
  }
}

/** 0–1 */
export function ratio(p: Progress | null): number {
  if (!p || p.total <= 0) return 0
  return Math.min(1, p.seen.length / p.total)
}
