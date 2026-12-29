// The computer's layout seen from a phone: the bar opens the prototype again in a frame as wide as a computer. The frame is told
// so by its name, read here before shim.ts may write its own there.
export const PC_NAME = 'moo-pc'
export const inPcFrame = typeof window !== 'undefined' && window.name.startsWith(PC_NAME)
