// The More page (ROADMAP J17): every section and tool that has no button of its own in the
// bottom bar, one row each, in MORE_ORDER. A new section lands here by itself.
import type { TabProps } from '../sections/types.ts'
import MoreList from '../shared/day/MoreList.tsx'

export default function MorePage(props: TabProps) {
  return <MoreList {...props} />
}

