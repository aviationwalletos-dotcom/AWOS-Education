// PPL 이론과정 — PHAK 한국어 교재 한 장을 슬라이드로 나눠 보여 준다(public/courses/ppl/phak-XX.html).
//  · 슬라이드: 표지(머리) → 이론 단계(본문 section 하나씩) → 예제(평가 문제 하나씩)
//  · 교재 파일은 고치지 않는다. 같은 출처 iframe 이라 불러온 뒤 클래스만 걸어 지금 슬라이드만 보이게 한다.
//  · 넘기기: 위 단계 목록 · [이전]/[다음] · 키보드 ←/→
import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { markSeen } from '../../lib/progress'

interface Slide {
  kind: 'cover' | 'step' | 'quiz'
  /** 단계 목록에 보이는 짧은 이름 */
  short: string
  title: string
  /** 표지 · 단계: 그 요소의 id(없으면 순번), 예제: 문제 순번 */
  key: string
}

const SLIDE_CSS = `
html.awos-slide,html.awos-slide body{height:auto!important;min-height:0!important}
html.awos-slide nav{display:none!important}
html.awos-slide header,html.awos-slide main>section,html.awos-slide footer{display:none!important}
html.awos-slide .awos-on{display:block!important}
html.awos-slide main>section{margin-top:0}
html.awos-slide #qs>article{display:none!important}
html.awos-slide #qs>article.awos-on{display:block!important}
html.awos-slide #quiz:not(.awos-first)>p{display:none}
html.awos-slide #reset{display:none}
html.awos-slide #quiz.awos-last #reset{display:inline-block}
`

export default function PhakChapter() {
  const { itemId = '' } = useParams()
  const ref = useRef<HTMLIFrameElement>(null)
  const topRef = useRef<HTMLDivElement>(null)
  const [h, setH] = useState(700)
  const [slides, setSlides] = useState<Slide[]>([])
  const [idx, setIdx] = useState(0)
  const num = itemId.replace(/^ch/, '')
  const src = `${import.meta.env.BASE_URL}courses/ppl/phak-${num}.html`

  const doc = () => ref.current?.contentDocument ?? null

  /** idx 슬라이드만 보이게 */
  const apply = useCallback(
    (i: number, list: Slide[]) => {
      const d = doc()
      const s = list[i]
      if (!d || !s) return
      d.querySelectorAll('.awos-on').forEach((el) => el.classList.remove('awos-on'))
      const quiz = d.getElementById('quiz')
      quiz?.classList.remove('awos-first', 'awos-last')
      if (s.kind === 'cover') d.querySelector('header')?.classList.add('awos-on')
      if (s.kind === 'step') d.querySelectorAll('main > section')[+s.key]?.classList.add('awos-on')
      if (s.kind === 'quiz' && quiz) {
        quiz.classList.add('awos-on')
        const arts = d.querySelectorAll('#qs > article')
        arts[+s.key]?.classList.add('awos-on')
        if (+s.key === 0) quiz.classList.add('awos-first')
        if (+s.key === arts.length - 1) quiz.classList.add('awos-last')
      }
      if (i === list.length - 1) d.querySelector('footer')?.classList.add('awos-on')
      d.defaultView?.scrollTo(0, 0)
      setH(Math.ceil(d.body.getBoundingClientRect().height + 24))
    },
    [],
  )

  // 교재를 불러오면 슬라이드 목록을 만든다
  useEffect(() => {
    const frame = ref.current
    if (!frame) return
    let ro: ResizeObserver | null = null
    let offKey: (() => void) | null = null
    const hook = () => {
      const d = frame.contentDocument
      if (!d?.body || !d.querySelector('main')) return
      if (!d.getElementById('awos-slide-css')) {
        const st = d.createElement('style')
        st.id = 'awos-slide-css'
        st.textContent = SLIDE_CSS
        d.head.append(st)
      }
      d.documentElement.classList.add('awos-slide')
      d.querySelectorAll<HTMLAnchorElement>('a[href^="http"]').forEach((a) => {
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
      })

      const list: Slide[] = []
      const h1 = d.querySelector('header h1')?.textContent?.trim() ?? `PHAK ${num}`
      list.push({ kind: 'cover', short: '표지', title: h1, key: 'cover' })
      const sections = Array.from(d.querySelectorAll('main > section'))
      sections.forEach((sec, i) => {
        if (sec.id === 'quiz') return
        const tag = sec.querySelector('small')?.textContent ?? ''
        const no = tag.match(/(\d{2})/)?.[1] ?? String(i + 1).padStart(2, '0')
        list.push({ kind: 'step', short: no, title: sec.querySelector('h2')?.textContent?.trim() ?? `${no}`, key: String(i) })
      })
      const arts = d.querySelectorAll('#qs > article')
      arts.forEach((a, i) => {
        list.push({ kind: 'quiz', short: `예제 ${i + 1}`, title: a.querySelector('b')?.textContent?.replace(/^\d+\.\s*/, '').trim() ?? `예제 ${i + 1}`, key: String(i) })
      })
      setSlides(list)
      setIdx(0)
      apply(0, list)

      // 교재 안의 "n강 복습" 같은 안쪽 링크 → 그 단계 슬라이드로
      d.addEventListener('click', (e) => {
        const a = (e.target as HTMLElement).closest('a[href^="#"]') as HTMLAnchorElement | null
        if (!a) return
        const id = a.getAttribute('href')!.slice(1)
        const secIdx = sections.findIndex((s) => s.id === id)
        if (secIdx < 0) return
        e.preventDefault()
        const at = list.findIndex((s) => s.kind === 'step' && +s.key === secIdx)
        if (at >= 0) setIdx(at)
      })
      // 다시 풀기 → 첫 예제로
      d.getElementById('reset')?.addEventListener('click', () => setIdx(list.findIndex((s) => s.kind === 'quiz')))
      // 교재 안에 초점이 있어도 ←/→ 로 넘긴다
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'ArrowRight') setIdx((v) => Math.min(v + 1, list.length - 1))
        if (e.key === 'ArrowLeft') setIdx((v) => Math.max(v - 1, 0))
      }
      d.addEventListener('keydown', onKey)
      offKey = () => d.removeEventListener('keydown', onKey)

      // 문서 높이(scrollHeight)는 iframe 높이 아래로 줄지 않는다 — 본문 실제 높이로 잰다
      const measure = () => setH(Math.ceil(d.body.getBoundingClientRect().height + 24))
      ro?.disconnect()
      ro = new ResizeObserver(measure)
      ro.observe(d.body)
      measure()
    }
    frame.addEventListener('load', hook)
    hook()
    return () => {
      frame.removeEventListener('load', hook)
      ro?.disconnect()
      offKey?.()
    }
  }, [src, num, apply])

  useEffect(() => {
    apply(idx, slides)
    const cur = slides[idx]
    if (cur) markSeen(`ppl/${itemId}`, `${cur.kind}-${cur.key}`, slides.length)
    const top = topRef.current
    if (top && top.getBoundingClientRect().top < 0) top.scrollIntoView({ block: 'start' })
  }, [idx, slides, apply, itemId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) return
      if (e.key === 'ArrowRight') setIdx((v) => Math.min(v + 1, slides.length - 1))
      if (e.key === 'ArrowLeft') setIdx((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slides.length])

  const cur = slides[idx]
  const last = slides.length - 1
  const stepCount = slides.filter((s) => s.kind === 'step').length
  const quizCount = slides.filter((s) => s.kind === 'quiz').length

  const NavBtns = ({ big }: { big?: boolean }) => (
    <div className="flex items-center gap-2">
      <button type="button" onClick={() => setIdx((v) => Math.max(v - 1, 0))} disabled={idx === 0} className={`awos-btn-line inline-flex disabled:opacity-40 ${big ? '' : '!min-h-[34px] !px-2.5'}`} aria-label="이전 슬라이드">
        <ChevronLeft className="h-4 w-4" aria-hidden={true} />
        {big && '이전'}
      </button>
      <span className="awos-num min-w-[56px] text-center text-[13px] font-bold text-[#334155]">
        {slides.length ? idx + 1 : 0} / {slides.length}
      </span>
      <button
        type="button"
        onClick={() => setIdx((v) => Math.min(v + 1, last))}
        disabled={idx >= last}
        className={`inline-flex items-center gap-1.5 rounded-[10px] bg-[#2563EB] px-3.5 text-[13px] font-bold text-white hover:bg-[#1D4ED8] disabled:opacity-40 ${big ? 'min-h-[40px]' : 'min-h-[34px]'}`}
        aria-label="다음 슬라이드"
      >
        {big && '다음'}
        <ChevronRight className="h-4 w-4" aria-hidden={true} />
      </button>
    </div>
  )

  return (
    <div ref={topRef} className="scroll-mt-4 space-y-3">
      <div className="awos-card p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="min-w-0 text-[13px] text-[#64748B]">
            이론 <b className="text-[#0F172A]">{stepCount}단계</b> · 예제 <b className="text-[#0F172A]">{quizCount}문항</b>
            {cur && (
              <>
                <span className="mx-1.5 text-[#CBD5E1]">|</span>
                <span className="font-bold text-[#2563EB]">{cur.kind === 'cover' ? '표지' : cur.kind === 'step' ? `이론 ${cur.short}` : cur.short}</span>
              </>
            )}
          </p>
          <NavBtns />
        </div>
        <ol className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:thin]" aria-label="슬라이드">
          {slides.map((s, i) => (
            <li key={`${s.kind}-${s.key}`} className="shrink-0">
              <button
                type="button"
                onClick={() => setIdx(i)}
                title={s.title}
                aria-current={i === idx ? 'step' : undefined}
                className={`inline-flex min-h-[32px] items-center border px-2.5 text-[12.5px] font-bold ${
                  i === idx
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                    : s.kind === 'quiz'
                      ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:bg-[#F1F5F9]'
                }`}
              >
                {s.short}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-[#E6EBF2] bg-white">
        <iframe ref={ref} key={src} title={`PHAK ${num}`} src={src} style={{ height: h }} className="block w-full border-0" scrolling="no" />
      </div>

      <div className="flex justify-end">
        <NavBtns big />
      </div>
    </div>
  )
}
