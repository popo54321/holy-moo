// The computer version, drawn at a computer's width and made small to fit a phone. "Bigger" lets a reader slide around it.
import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n/lang.ts'
import { PC_NAME } from './pc.ts'

const WIDTH = 1280
const WORDS = {
  en: { title: 'The computer version', fit: 'Fit the screen', big: 'Bigger', back: 'Back to phone', turn: 'Turn your phone sideways to see it larger.' },
  th: { title: 'แบบจอคอมพิวเตอร์', fit: 'พอดีจอ', big: 'ขยาย', back: 'กลับไปแบบมือถือ', turn: 'หมุนมือถือเป็นแนวนอน จะเห็นใหญ่ขึ้น' },
}

export default function PcView({ onClose }: { onClose: () => void }) {
  const [lang] = useLang()
  const w = WORDS[lang]
  const box = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ w: 390, h: 600 })
  const [big, setBig] = useState(false)
  useEffect(() => {
    const measure = () => box.current && setSize({ w: box.current.clientWidth, h: box.current.clientHeight })
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])
  const scale = big ? Math.max(0.62, size.w / WIDTH) : size.w / WIDTH
  const height = Math.max(720, size.h / scale)
  return (
    <div className="proto-pc" role="region" aria-label={w.title}>
      <div className="proto-pc-bar">
        <button type="button" onClick={onClose}>
          ‹ {w.back}
        </button>
        <button type="button" aria-pressed={big} onClick={() => setBig(!big)}>
          {big ? w.fit : w.big}
        </button>
      </div>
      <p className="proto-pc-turn">{w.turn}</p>
      <div className="proto-pc-box" ref={box}>
        <div style={{ width: WIDTH * scale, height: height * scale }}>
          <iframe name={PC_NAME} title={w.title} src={`${location.pathname}${location.search}`} style={{ width: WIDTH, height, transform: `scale(${scale})` }} />
        </div>
      </div>
    </div>
  )
}
