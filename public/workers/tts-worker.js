// TTS Worker - Handles text-to-speech synthesis
class TTSWorker {
  constructor() {
    this.isReady = false
    this.audioContext = null
  }

  async loadModel() {
    try {
      console.log("Loading TTS model...")

      // Simulate TTS model loading
      await new Promise((resolve) => setTimeout(resolve, 1500))

      this.isReady = true
      self.postMessage({ type: "ready" })
      console.log("TTS model loaded successfully")
    } catch (error) {
      console.error("Failed to load TTS model:", error)
      self.postMessage({ type: "error", error: error.message })
    }
  }

  async synthesizeSpeech(text, startTime) {
    if (!this.isReady) return

    try {
      console.log("Synthesizing speech for:", text)

      // Simulate TTS processing time based on text length
      const processingTime = Math.max(200, text.length * 10)
      await new Promise((resolve) => setTimeout(resolve, processingTime))

      // Create a proper WAV audio buffer instead of raw Float32Array
      const sampleRate = 44100
      const duration = Math.max(1, text.length * 0.05)
      const samples = Math.floor(sampleRate * duration)

      // Generate audio samples
      const audioSamples = new Float32Array(samples)
      for (let i = 0; i < samples; i++) {
        const t = i / sampleRate
        // Create a more pleasant tone with multiple frequencies
        audioSamples[i] =
          Math.sin(2 * Math.PI * 440 * t) * 0.1 * Math.exp(-t * 2) +
          Math.sin(2 * Math.PI * 880 * t) * 0.05 * Math.exp(-t * 3)
      }

      // Convert to 16-bit PCM WAV format
      const wavBuffer = this.createWavBuffer(audioSamples, sampleRate)
      const actualProcessingTime = Math.round(performance.now() - startTime)

      self.postMessage({
        type: "audio",
        data: {
          audioBuffer: wavBuffer,
          processingTime: actualProcessingTime,
        },
      })
    } catch (error) {
      console.error("TTS synthesis error:", error)
      self.postMessage({ type: "error", error: error.message })
    }
  }

  createWavBuffer(audioSamples, sampleRate) {
    const length = audioSamples.length
    const arrayBuffer = new ArrayBuffer(44 + length * 2)
    const view = new DataView(arrayBuffer)

    // WAV header
    const writeString = (offset, string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i))
      }
    }

    writeString(0, "RIFF")
    view.setUint32(4, 36 + length * 2, true)
    writeString(8, "WAVE")
    writeString(12, "fmt ")
    view.setUint32(16, 16, true)
    view.setUint16(20, 1, true)
    view.setUint16(22, 1, true)
    view.setUint32(24, sampleRate, true)
    view.setUint32(28, sampleRate * 2, true)
    view.setUint16(32, 2, true)
    view.setUint16(34, 16, true)
    writeString(36, "data")
    view.setUint32(40, length * 2, true)

    // Convert float samples to 16-bit PCM
    let offset = 44
    for (let i = 0; i < length; i++) {
      const sample = Math.max(-1, Math.min(1, audioSamples[i]))
      view.setInt16(offset, sample * 0x7fff, true)
      offset += 2
    }

    return arrayBuffer
  }
}

const ttsWorker = new TTSWorker()

self.onmessage = async (event) => {
  const { type, data } = event.data

  switch (type) {
    case "load":
      await ttsWorker.loadModel()
      break
    case "synthesize":
      await ttsWorker.synthesizeSpeech(data.text, data.startTime)
      break
    default:
      console.warn("Unknown message type:", type)
  }
}
