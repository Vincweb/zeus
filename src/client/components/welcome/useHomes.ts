import { useQuery } from '@tanstack/react-query'
import { fetchHomes } from '../../api'
import { useT } from '../../i18n'
import { useRecentHomes } from '../../recent'
import { entriesOf } from './homeEntries'

/**
 * The parent folders the welcome page offers: the one Zeus was started in and the ones this
 * browser opened before. Read once for the whole page — the button of the hero and the cards
 * under it must never disagree on which folder comes first.
 */
export const useHomes = () => {
  const t = useT()
  const recents = useRecentHomes()
  const remembered = recents.map((recent) => recent.root)
  const homes = useQuery({
    queryKey: ['homes', remembered.join('\n')],
    queryFn: () => fetchHomes(remembered),
    // Forgetting one re-asks with a shorter list: keep the cards on screen meanwhile.
    placeholderData: (previous) => previous,
  })
  return { homes, entries: entriesOf(homes.data?.candidates ?? [], recents, t.locale) }
}
