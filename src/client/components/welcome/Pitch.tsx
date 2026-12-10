import type { ReactNode } from 'react'
import { useT } from '../../i18n'

const Icon = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className="size-5"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

const FEATURE_ICONS: ReactNode[] = [
  <Icon>
    <path d="M4 6h16M4 12h16M4 18h10" />
    <circle cx="19" cy="18" r="2" />
  </Icon>,
  <Icon>
    <path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Icon>,
  <Icon>
    <path d="M12 4v13" />
    <path d="m6.5 12 5.5 5.5 5.5-5.5" />
    <path d="M5 20.5h14" />
  </Icon>,
  <Icon>
    <path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3.5 17.5v3h3l5.7-5.7a4 4 0 0 0 5.3-5.3l-2.6 2.6-2.4-.6-.6-2.4z" />
  </Icon>,
]

const Title = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className="scroll-mt-6 text-[20px] font-semibold tracking-tight">
    {children}
  </h2>
)

export const Features = () => {
  const t = useT()
  return (
    <section className="flex flex-col gap-4 py-8">
      <Title>{t.pitch.featuresTitle}</Title>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {t.pitch.features.map((feature, index) => (
          <article
            key={feature.title}
            className="flex flex-col gap-2 rounded-xl border border-line bg-panel p-4 shadow-card"
          >
            <span className="flex size-9 items-center justify-center rounded-lg bg-accent-soft text-accent">
              {FEATURE_ICONS[index]}
            </span>
            <h3 className="text-[14px] font-semibold">{feature.title}</h3>
            <p className="text-[13px] leading-relaxed text-muted">{feature.text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

const STEP_CODES = ['.zeus/', 'gh + git', 'zeus mcp']

export const Steps = () => {
  const t = useT()
  return (
    <section className="flex flex-col gap-4 py-8">
      <Title id="comment">{t.pitch.stepsTitle}</Title>
      <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
        {t.pitch.steps.map((step, index) => (
          <li
            key={step.title}
            className="flex gap-3 rounded-xl border border-line bg-panel p-4 shadow-card"
          >
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-fill text-[13px] font-semibold text-on-accent">
              {index + 1}
            </span>
            <span className="flex min-w-0 flex-col gap-1.5">
              <span className="text-[14px] font-semibold">{step.title}</span>
              <code className="w-fit rounded bg-line-soft px-2 py-0.5 font-mono text-[12px]">
                {STEP_CODES[index]}
              </code>
              <span className="text-[13px] leading-relaxed text-muted">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** Where Zeus stops, so nobody looks here for what another tool answers better. */
export const Boundary = () => {
  const t = useT()
  const sides = [
    { name: 'Zeus', scope: t.pitch.zeusScope, accent: true, points: t.pitch.zeusPoints },
    { name: 'code-atlas', scope: t.pitch.atlasScope, accent: false, points: t.pitch.atlasPoints },
  ]
  return (
    <section className="flex flex-col gap-4 py-8">
      <Title>{t.pitch.boundaryTitle}</Title>
      <p className="max-w-3xl text-[14px] leading-relaxed text-muted">{t.pitch.boundaryText}</p>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {sides.map((side) => (
          <div
            key={side.name}
            className={
              side.accent
                ? 'rounded-xl border border-accent-fill bg-accent-soft p-4'
                : 'rounded-xl border border-line bg-panel p-4'
            }
          >
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold">{side.name}</span>
              <span className="text-[12.5px] text-muted">{side.scope}</span>
            </div>
            <ul className="mt-2 flex list-disc flex-col gap-1 pl-4 text-[13px] leading-relaxed text-muted">
              {side.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

/** What is not there yet, said as such: the page must not promise what it cannot do today. */
export const Roadmap = () => {
  const t = useT()
  return (
    <section className="flex flex-col gap-3 py-8">
      <Title>{t.pitch.nextTitle}</Title>
      <p className="text-[13.5px] text-muted">{t.pitch.nextIntro}</p>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {t.pitch.next.map((item) => (
          <li
            key={item}
            className="rounded-full border border-dashed border-line px-3 py-1 text-[12.5px] text-muted"
          >
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}

export const Trust = () => {
  const t = useT()
  return (
    <section className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-line py-8 md:grid-cols-3">
      {t.pitch.trust.map((item) => (
        <div key={item.title}>
          <h3 className="text-[13.5px] font-semibold">{item.title}</h3>
          <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.text}</p>
        </div>
      ))}
    </section>
  )
}
