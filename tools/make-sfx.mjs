// Run with: node tools/make-sfx.mjs
// Writes the four sound effects as 16-bit mono WAV files, so nothing is downloaded.
import {mkdirSync, writeFileSync} from "node:fs"
import {fileURLToPath} from "node:url"

const RATE = 44100
const out = fileURLToPath(new URL("../WalkAroundTheLie/Assets/Audio/", import.meta.url))

function write(name, seconds, sample) {
  const count = Math.round(seconds * RATE)
  const data = new Float64Array(count)
  let peak = 0
  for (let i = 0; i < count; i++) {
    data[i] = sample(i / RATE)
    peak = Math.max(peak, Math.abs(data[i]))
  }
  const buffer = Buffer.alloc(44 + count * 2)
  buffer.write("RIFF", 0)
  buffer.writeUInt32LE(36 + count * 2, 4)
  buffer.write("WAVEfmt ", 8)
  buffer.writeUInt32LE(16, 16)
  buffer.writeUInt16LE(1, 20) // PCM
  buffer.writeUInt16LE(1, 22) // mono
  buffer.writeUInt32LE(RATE, 24)
  buffer.writeUInt32LE(RATE * 2, 28)
  buffer.writeUInt16LE(2, 32)
  buffer.writeUInt16LE(16, 34)
  buffer.write("data", 36)
  buffer.writeUInt32LE(count * 2, 40)
  for (let i = 0; i < count; i++) {
    // 5 ms fade at both ends to avoid clicks.
    const fade = Math.min(1, i / 220, (count - 1 - i) / 220)
    buffer.writeInt16LE(Math.round((data[i] / peak) * 0.8 * fade * 32767), 44 + i * 2)
  }
  writeFileSync(out + name, buffer)
}

// A fixed seed keeps the files identical between runs.
let seed = 7
const noise = () => {
  seed = (seed * 48271) % 2147483647
  return (seed / 2147483647) * 2 - 1
}
const tone = (f, t) => Math.sin(2 * Math.PI * f * t)
const note = (f, t, start, decay) => (t < start ? 0 : tone(f, t - start) * Math.exp(-(t - start) * decay))

mkdirSync(out, {recursive: true})

// Glass breaking: a burst of noise and a few high ringing pieces.
write("shatter.wav", 0.7, (t) =>
  noise() * Math.exp(-t * 14) +
  0.4 * (note(3100, t, 0.02, 12) + note(4300, t, 0.07, 14) + note(2500, t, 0.13, 10) + note(5200, t, 0.2, 18)))

// Wrong spot: two soft falling notes.
write("return.wav", 0.35, (t) => note(330, t, 0, 14) + note(247, t, 0.12, 14))

// Look this way: a bright two-note chime.
write("chime.wav", 1.0, (t) => note(880, t, 0, 4) + note(1320, t, 0.18, 4))

// Case closed: a rising chord.
write("closed.wav", 1.6, (t) =>
  note(523.25, t, 0, 2.5) + note(659.25, t, 0.15, 2.5) + note(783.99, t, 0.3, 2.5) + note(1046.5, t, 0.45, 2.2))

console.log(`wrote 4 files to ${out}`)
