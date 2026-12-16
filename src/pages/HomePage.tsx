// 홈 — ① 배정된 교육과정과 진도 ② 세 갈래(이론 학습 · 차트 해독 · 절차 연습) 바로가기 ③ APT 안내
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ChevronRight } from 'lucide-react'

import { ASSIGNED } from '../assignments'
import { ratio, readProgress } from '../lib/progress'
import { MENU, MODULE_DESC } from '../menu'
import { AWOS_ORIGIN, MODULE } from '../module'
import { PanelHeader } from '../shell/PanelHeader'
import { SECTIONS } from '../shell/types'
import type { AssignedCourse } from '../assignments'

const pct = (v: number) => Math.round(v * 100)

function courseState(course: AssignedCourse) {
  const units = course.units.map((u) => ({ ...u, r: ratio(readProgress(u.key)), at: readProgress(u.key)?.at ?? 0 }))
  const total = units.length ? units.reduce((a, u) => a + u.r, 0) / units.length : 0
  const done = units.filter((u) => u.r >= 1).length
  // 이어서: 하다 만 것 중 가장 최근 → 없으면 아직 안 한 첫 단위
  const inProgress = units.filter((u) => u.r > 0 && u.r < 1).sort((a, b) => b.at - a.at)[0]
  const next = inProgress ?? units.find((u) => u.r === 0) ?? null
  return { units, total, done, next }
}

export default function HomePage() {
  const courses = useMemo(() => ASSIGNED.map((c) => ({ course: c, ...courseState(c) })), [])
  const overall = courses.length ? courses.reduce((a, c) => a + c.total, 0) / courses.length : 0
  const sectionLabel = (id: string) => SECTIONS.find((s) => s.id === id)?.label ?? ''

  return (
    <>
      <PanelHeader title={MODULE.title} desc={MODULE_DESC} />

      {/* ① 배정된 교육과정 */}
      <section className="awos-card p-4 sm:p-5" aria-labelledby="my-courses">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 id="my-courses" className="text-[16px] font-extrabold tracking-tight text-[#0F172A]">
              내 교육과정
            </h3>
            <p className="mt-0.5 text-[12.5px] text-[#64748B]">관리자가 배정한 과정 {courses.length}개</p>
          </div>
          <div className="text-right">
            <p className="awos-num text-[26px] font-extrabold leading-none text-[#2563EB]">
              {pct(overall)}
              <span className="text-[15px]">%</span>
            </p>
            <p className="mt-1 text-[12px] text-[#64748B]">전체 진도</p>
          </div>
        </div>

        <ul className="mt-4 grid gap-3 xl:grid-cols-3">
          {courses.map(({ course, units, total, done, next }) => (
            <li key={course.id} className="awos-inset flex flex-col p-4">
              <p className="text-[11.5px] font-extrabold tracking-wide text-[#2563EB]">{sectionLabel(course.section)}</p>
              <h4 className="mt-0.5 text-[15px] font-extrabold tracking-tight text-[#0F172A]">{course.title}</h4>
              <p className="mt-0.5 text-[12.5px] text-[#64748B]">{course.desc}</p>

              <div className="mt-3 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden bg-[#E2E8F0]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct(total)} aria-label={`${course.title} 진도`}>
                  <div className="h-full bg-[#2563EB]" style={{ width: `${pct(total)}%` }} />
                </div>
                <span className="awos-num w-[44px] text-right text-[14px] font-extrabold text-[#0F172A]">{pct(total)}%</span>
              </div>
              <p className="mt-1.5 text-[12.5px] text-[#475569]">
                {units.length > 1 ? (
                  <>
                    완료 <b className="text-[#0F172A]">{done}</b> / {units.length}
                  </>
                ) : (
                  <>{total >= 1 ? '완료' : total > 0 ? '진행 중' : '시작 전'}</>
                )}
                <span className="mx-1.5 text-[#CBD5E1]">|</span>
                배정 {course.by}
                {course.due && ` · 기한 ${course.due}`}
              </p>

              {units.length > 1 && (
                <ul className="mt-3 flex flex-wrap gap-1" aria-label="단위별 진도">
                  {units.map((u) => (
                    <li key={u.key}>
                      <Link
                        to={u.to}
                        title={`${u.label} · ${pct(u.r)}%`}
                        className={`block h-[26px] min-w-[26px] border px-1.5 text-center text-[11.5px] font-bold leading-[24px] ${
                          u.r >= 1 ? 'border-[#2563EB] bg-[#2563EB] text-white' : u.r > 0 ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]' : 'border-[#E2E8F0] bg-white text-[#64748B] hover:bg-[#F1F5F9]'
                        }`}
                      >
                        {u.label.match(/^(\d+)장/)?.[1] ?? u.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-auto pt-4">
                {next ? (
                  <Link to={next.to} className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#2563EB] px-3.5 text-[13px] font-bold text-white hover:bg-[#1D4ED8]">
                    {next.r > 0 ? '이어서' : '시작'} · {next.label}
                    <ArrowRight className="h-4 w-4" aria-hidden={true} />
                  </Link>
                ) : (
                  <span className="inline-flex min-h-[38px] items-center border border-[#BBF7D0] bg-[#F0FDF4] px-3.5 text-[13px] font-bold text-[#15803D]">과정 완료</span>
                )}
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[12px] text-[#94A3B8]">배정은 AWOS 연동 전이라 예시이며, 진도는 이 기기에 저장됩니다.</p>
      </section>

      {/* ② 세 갈래 바로가기 */}
      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        {SECTIONS.filter((s) => s.id !== 'admin').map((sec) => (
          <section key={sec.id} className="awos-card p-4">
            <h3 className="text-[15px] font-extrabold tracking-tight text-[#0F172A]">{sec.label}</h3>
            <p className="text-[12.5px] text-[#64748B]">{sec.desc}</p>
            <ul className="mt-3 border-t border-[#EEF2F7]">
              {MENU.filter((g) => g.section === sec.id).map((g) => (
                <li key={g.id} className="border-b border-[#EEF2F7] last:border-b-0">
                  <Link to={`/${g.id}`} className="flex min-h-[42px] items-center justify-between gap-2 px-1 text-[14px] font-semibold text-[#334155] hover:bg-[#F8FAFC]">
                    <span className="flex min-w-0 items-center gap-2">
                      <g.icon className="h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden={true} />
                      <span className="truncate">{g.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-[12px] font-semibold text-[#94A3B8]">
                      {g.items.length}
                      <ChevronRight className="h-4 w-4" aria-hidden={true} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      {/* ③ APT 안내 */}
      <AptPromo />
    </>
  )
}

/** AWOS Procedure Trainer(APT) — 개발 중인 절차 훈련 시뮬레이터 안내 */
function AptPromo() {
  return (
    <section className="relative mt-3 overflow-hidden border border-[#0B1B3F] bg-[#071433] text-white" aria-labelledby="apt-title">
      <div className="pointer-events-none absolute inset-0 hidden opacity-70 sm:block" aria-hidden="true">
        <svg viewBox="0 0 1200 360" preserveAspectRatio="xMaxYMid slice" className="h-full w-full">
          <defs>
            <radialGradient id="apt-glow" cx="78%" cy="45%" r="55%">
              <stop offset="0" stopColor="#1E56FF" stopOpacity="0.55" />
              <stop offset="1" stopColor="#071433" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="360" fill="url(#apt-glow)" />
          {/* 거리 고리 · 방사선 */}
          <g fill="none" stroke="#5B8CFF" strokeOpacity="0.28">
            <circle cx="930" cy="170" r="60" />
            <circle cx="930" cy="170" r="120" />
            <circle cx="930" cy="170" r="180" />
            <circle cx="930" cy="170" r="240" />
            <path d="M930 170 L1200 20 M930 170 L1200 320 M930 170 L640 10 M930 170 L660 350 M930 170 L930 -60 M930 170 L930 400" strokeDasharray="3 7" />
          </g>
          {/* 절차 경로: 진입 → Arc → 체공 장주 */}
          <path d="M560 330 C640 300 700 250 742 196 A190 190 0 0 1 1010 0" fill="none" stroke="#7DD3FC" strokeWidth="2.5" strokeDasharray="10 7" />
          <rect x="1010" y="86" width="150" height="64" rx="32" fill="none" stroke="#FFFFFF" strokeOpacity="0.9" strokeWidth="2.5" />
          <circle cx="930" cy="170" r="5" fill="#FFFFFF" />
          <circle cx="742" cy="196" r="5" fill="#7DD3FC" />
          <path d="M556 338 l14 -18 l4 12 l12 4 z" fill="#FFFFFF" />
        </svg>
      </div>

      <div className="relative grid gap-6 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:p-10">
        <div>
          <p className="inline-flex items-center gap-2 border border-white/25 bg-white/10 px-2.5 py-1 text-[12px] font-bold text-white">
            <span className="h-1.5 w-1.5 rounded-full bg-[#34D399]" aria-hidden="true" />
            개발 중 · 출시 예정
          </p>
          <h3 id="apt-title" className="mt-4 text-[30px] font-extrabold leading-[1.15] tracking-tight text-white sm:text-[38px]">
            AWOS Procedure Trainer
            <span className="ml-3 align-middle text-[18px] font-extrabold tracking-[0.18em] text-[#7DD3FC] sm:text-[20px]">APT</span>
          </h3>
          <p className="mt-3 max-w-[560px] text-[15.5px] leading-relaxed text-[#DCE6FF]">
            이론으로 배우고 차트로 읽은 절차를, 직접 비행하며 몸에 익히는 절차 훈련 시뮬레이터입니다.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={`${AWOS_ORIGIN}/inquiry`} className="inline-flex min-h-[44px] items-center gap-1.5 bg-white px-4 text-[14px] font-extrabold text-[#0B1B3F] hover:bg-[#DCE6FF]">
              출시 소식 · 도입 문의
              <ArrowRight className="h-4 w-4" aria-hidden={true} />
            </a>
            <Link to="/g1000/pfd" className="inline-flex min-h-[44px] items-center border border-white/40 px-4 text-[14px] font-bold text-white hover:bg-white/10">
              지금은 G1000 Trainer로 연습
            </Link>
          </div>
        </div>

        <ul className="grid content-center gap-2.5">
          {[
            ['이론 → 차트 → 절차', 'AWOS Edu에서 배운 내용이 한 흐름으로 이어집니다.'],
            ['절차 중심 훈련', '출항 · 체공 · 접근 같은 절차를 처음부터 끝까지 반복합니다.'],
            ['교육원과 연결', '연습 결과를 교관과 교육원이 함께 볼 수 있게 준비합니다.'],
          ].map(([t, d]) => (
            <li key={t} className="border border-white/15 bg-[#0B1B3F]/80 p-3.5 backdrop-blur-sm">
              <p className="text-[14.5px] font-extrabold text-white">{t}</p>
              <p className="mt-0.5 text-[13px] leading-relaxed text-[#C7D5F5]">{d}</p>
            </li>
          ))}
        </ul>
      </div>
      <p className="relative border-t border-white/10 px-6 py-2.5 text-[12px] text-[#9FB3DD] sm:px-8 lg:px-10">개발 중인 프로그램으로, 구성과 기능은 출시 전에 바뀔 수 있습니다.</p>
    </section>
  )
}
