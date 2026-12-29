// The home page: one page for today (src/shared/day/OneToday.tsx), opened on "My day". It reads the arts for today, so
// its code loads after the page and works in small steps.
import type { TabProps } from '../../sections/types.ts'
import OneToday from '../../shared/day/OneToday.tsx'
import '../../install/install.css'
import './home.css'

export default function HomePage({ go }: TabProps) {
  return <OneToday go={go} start="mine" />
}
