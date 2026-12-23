import { WELCOME_PATH } from '../../shared/routes'
import { useT } from '../i18n'
import { Button, Link, RefreshIcon } from './ui'

/** A root the server could not read: why, and the two ways out. */
export const Unreadable = ({
  root,
  message,
  onRetry,
}: {
  root: string
  message: string
  onRetry: () => void
}) => {
  const t = useT()
  return (
    <div className="grid min-h-screen place-content-center px-6">
      <div className="max-w-lg rounded-xl border border-line bg-panel p-5 shadow-card">
        <h1 className="text-[15px] font-semibold">{t.dashboard.unreadable}</h1>
        <p className="mt-1 font-mono text-[12px] break-all text-muted">{root}</p>
        <p className="mt-2 text-[13px] text-danger">{message}</p>
        <div className="mt-4 flex gap-2">
          <Button onClick={onRetry}>
            <RefreshIcon /> {t.dashboard.retry}
          </Button>
          <Link
            to={WELCOME_PATH}
            className="inline-flex h-7 items-center rounded-md px-2.5 text-[12px] font-medium text-accent hover:underline"
          >
            {t.dashboard.chooseOther}
          </Link>
        </div>
      </div>
    </div>
  )
}
