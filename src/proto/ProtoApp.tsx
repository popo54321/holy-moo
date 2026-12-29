// The prototype's frame: the bar, and under it the app, drawn afresh when the version changes.
import App from '../App.tsx'
import ProtoBar from './ProtoBar.tsx'
import { useProto } from './proto.ts'
import { forgetTabs } from './tabMemory.ts'
import { useEffect, useState } from 'react'
import { useLayout } from '../app/layout.ts'
import { inPcFrame } from './pc.ts'
import PcView from './PcView.tsx'

export default function ProtoApp() {
  const { v } = useProto()
  const [pc, setPc] = useState(false)
  const small = useLayout() !== 'computer' && !inPcFrame
  useEffect(() => forgetTabs, [v])
  return (
    <div className={`proto-root proto-v-${v}`}>
      {pc && small ? (
        <PcView onClose={() => setPc(false)} />
      ) : (
        <>
          <ProtoBar onPc={small ? () => setPc(true) : undefined} />
          <App key={v} />
        </>
      )}
    </div>
  )
}
