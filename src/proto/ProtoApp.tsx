// The prototype's frame: the bar, and under it the app, drawn afresh when the version changes.
import App from '../App.tsx'
import ProtoBar from './ProtoBar.tsx'
import { useProto } from './proto.ts'
import { forgetTabs } from './tabMemory.ts'
import { useEffect } from 'react'

export default function ProtoApp() {
  const { v } = useProto()
  useEffect(() => forgetTabs, [v])
  return (
    <div className={`proto-root proto-v-${v}`}>
      <ProtoBar />
      <App key={v} />
    </div>
  )
}
