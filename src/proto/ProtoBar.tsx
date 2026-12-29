// The bar over the prototype: today's version or the new one, the language, the labels, and a fresh start as a new
// person. It is not part of the app.
import { useState } from 'react'
import { setLang, useLang, type Lang } from '../i18n/lang.ts'
import { setProto, useProto } from './proto.ts'
import { startAsNew, startWithSample } from './sample.ts'
import './proto.css'

const WORDS = {
  en: { name: 'Prototype', made: 'made-up people', old: 'Current', new: 'New', pc: 'Computer', more: 'Options', marks: 'Show what’s new', first: 'Try it as a first-time user', sample: 'Put the made-up people back', bar: 'Prototype controls' },
  th: { name: 'ต้นแบบ', made: 'ข้อมูลสมมติ', old: 'แบบวันนี้', new: 'แบบใหม่', pc: 'จอคอม', more: 'ตัวเลือก', marks: 'แสดงป้ายว่าอะไรใหม่', first: 'ลองเปิดแบบคนใช้ครั้งแรก', sample: 'กลับไปใช้คนสมมติ', bar: 'แถบควบคุมต้นแบบ' },
}

export default function ProtoBar({ onPc }: { /** On a small screen: show the computer's layout. */ onPc?: () => void }) {
  const [lang] = useLang()
  const w = WORDS[lang]
  const { v, marks } = useProto()
  const [open, setOpen] = useState(false)
  const show = (x: 'old' | 'new') => {
    setProto({ v: x })
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="proto-bar" role="region" aria-label={w.bar} data-no-ask>
      <span className="proto-name">
        {w.name} <small>{w.made}</small>
      </span>
      <div className="proto-seg" role="group">
        {(['old', 'new'] as const).map((x) => (
          <button key={x} type="button" aria-pressed={v === x} onClick={() => show(x)}>
            {w[x]}
          </button>
        ))}
      </div>
      <div className="proto-seg proto-lang" role="group">
        {(['th', 'en'] as Lang[]).map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} lang={l} onClick={() => setLang(l)}>
            {l === 'th' ? 'ไทย' : 'EN'}
          </button>
        ))}
      </div>
      {onPc && (
        <button type="button" className="proto-opt proto-pc-open" onClick={onPc}>
          <span aria-hidden="true">🖥️</span> {w.pc}
        </button>
      )}
      <button type="button" className="proto-opt" aria-expanded={open} aria-label={w.more} onClick={() => setOpen(!open)}>
        ⋯
      </button>
      {open && (
        <div className="proto-menu">
          <span className="proto-name">
            {w.name} <small>{w.made}</small>
          </span>
          {v === 'new' && (
            <label>
              <input type="checkbox" checked={marks} onChange={(e) => setProto({ marks: e.target.checked })} /> {w.marks}
            </label>
          )}
          <button type="button" onClick={startAsNew}>
            {w.first}
          </button>
          <button type="button" onClick={startWithSample}>
            {w.sample}
          </button>
        </div>
      )}
    </div>
  )
}
