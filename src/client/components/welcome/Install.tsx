import { setupPath } from '../../../shared/routes'
import { useT } from '../../i18n'
import { Command, Link } from '../ui'

const COMMANDS = ['brew install node git gh', 'gh auth login', 'npx @vincweb/zeus']

/**
 * How Zeus gets onto another machine. Said here, on the page people land on, because the whole
 * point is that a machine is replaceable: three commands, and the fleet is back.
 */
export const Install = () => {
  const t = useT()
  return (
    <section className="flex flex-col gap-4 py-8">
      <div>
        <h2 id="installer" className="scroll-mt-6 text-[20px] font-semibold tracking-tight">
          {t.install.title}
        </h2>
        <p className="mt-1 max-w-3xl text-[14px] leading-relaxed text-muted">{t.install.intro}</p>
      </div>
      <ol className="m-0 grid list-none grid-cols-1 gap-3 p-0 md:grid-cols-3">
        {t.install.steps.map((step, index) => (
          <li
            key={step.title}
            className="flex flex-col rounded-xl border border-line bg-panel p-4 shadow-card"
          >
            <div className="flex items-center gap-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-fill text-[13px] font-semibold text-on-accent">
                {index + 1}
              </span>
              <span className="text-[14px] font-semibold">{step.title}</span>
            </div>
            <p className="mt-2 text-[13px] leading-relaxed text-muted">{step.text}</p>
            <div className="mt-2">
              <Command command={COMMANDS[index] ?? ''} />
            </div>
            {step.note && (
              <p className="mt-2 text-[12px] leading-relaxed text-faint">{step.note}</p>
            )}
          </li>
        ))}
      </ol>
      <p className="text-[13.5px] text-muted">
        {t.install.then}{' '}
        <Link to={setupPath()} className="font-medium text-accent hover:underline">
          {t.install.seeSetup}
        </Link>
        .
      </p>
    </section>
  )
}
