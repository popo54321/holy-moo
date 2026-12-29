// The Readings page, answer first (ROADMAP J20). From the top: whose chart, with an "Adjust" button
// when the page has a choice to make (which family or culture, for "Everything"); then each culture's
// card of main results, with each art's full reading one tap away; then lucky colours,
// life periods and the small arts (เลข ๗ ตัว, the Maya day), each folded up. With several cultures
// a row of links jumps to each; "Using your elements" sits under the Chinese card (ROADMAP J47).
import ReadNew from '../../shared/read/ReadNew.tsx'
import '../../chart/chart.css'
import '../../people/people.css'
import './readings.css'

/** The Readings page. */
export default function ReadPage(props: { onEdit: () => void }) {
  return <ReadNew {...props} />
}

