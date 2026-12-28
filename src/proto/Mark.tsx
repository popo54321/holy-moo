// The small labels of the prototype: what is new, what moved here, what the testers suggest taking away.
import { pick, useLang } from '../i18n/lang.ts'
import { useProto } from './proto.ts'
import './proto.css'

const WORDS = {
  en: { new: 'New', moved: 'Moved here', gone: 'Suggested to go' },
  th: { new: 'ใหม่', moved: 'ย้ายมาไว้ตรงนี้', gone: 'เสนอให้เอาออก' },
}

/** `children`: a few words on it, such as where it came from. Shown only while the labels are on. */
export function Mark({ kind, children }: { kind: 'new' | 'moved' | 'gone'; children?: string }) {
  const [lang] = useLang()
  const { marks, v } = useProto()
  if (!marks || v !== 'new') return null
  return (
    <span className={`proto-mark proto-${kind}`} data-no-ask>
      {pick(WORDS, lang)[kind]}
      {children && <span className="proto-mark-more"> {children}</span>}
    </span>
  )
}
