import { useT } from '../../i18n'
import { FleetArt } from './FleetArt'

/** What Zeus is for, said once and plainly, with the way in right under it. */
export const Hero = () => {
  const t = useT()
  return (
    <section className="grid grid-cols-1 items-center gap-10 py-10 lg:grid-cols-[1.05fr_1fr] lg:py-14">
      <div className="flex flex-col gap-6">
        <span className="w-fit rounded-full border border-line bg-panel px-3 py-1 text-[12px] text-muted">
          {t.hero.badge}
        </span>
        <h1 className="text-[34px] leading-[1.08] font-semibold tracking-tight sm:text-[46px]">
          {t.hero.title}
          <span className="block text-accent">{t.hero.titleAccent}</span>
        </h1>
        <p className="max-w-xl text-[15px] leading-relaxed text-muted">{t.hero.text}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href="#dossiers"
            className="rounded-lg bg-accent-fill px-5 py-2.5 text-[14px] font-medium text-on-accent hover:brightness-105"
          >
            {t.hero.open}
          </a>
          <a href="#comment" className="text-[13.5px] font-medium text-accent hover:underline">
            {t.hero.how}
          </a>
        </div>
      </div>
      <FleetArt />
    </section>
  )
}
