type SpeechAlternative = { transcript: string }
type SpeechResult = ArrayLike<SpeechAlternative> & { isFinal: boolean }
type SpeechResultEvent = { results: ArrayLike<SpeechResult> }
type SpeechErrorEvent = { error: string }

type SpeechRecognitionLike = {
  lang: string
  interimResults: boolean
  continuous: boolean
  onresult: ((event: SpeechResultEvent) => void) | null
  onerror: ((event: SpeechErrorEvent) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike
type SpeechRecognitionWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor
  webkitSpeechRecognition?: SpeechRecognitionConstructor
}

export type VoiceSearchController = Pick<SpeechRecognitionLike, 'start' | 'stop'>

export function createVoiceSearch(
  onResult: (transcript: string) => void,
  onError: (reason: string) => void,
  onEnd: () => void,
): VoiceSearchController | null {
  const browserWindow = window as SpeechRecognitionWindow
  const Recognition = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition
  if (!Recognition) return null

  const recognition = new Recognition()
  recognition.lang = 'en-PK'
  recognition.interimResults = false
  recognition.continuous = false
  recognition.onresult = (event) => {
    const transcript = event.results[event.results.length - 1]?.[0]?.transcript.trim()
    if (transcript) onResult(transcript)
  }
  recognition.onerror = (event) => onError(event.error)
  recognition.onend = onEnd

  return recognition
}

export function voiceSearchErrorMessage(reason: string) {
  if (reason === 'not-allowed' || reason === 'service-not-allowed') {
    return 'Allow microphone access for Grovia in your browser settings, then try again.'
  }
  if (reason === 'no-speech') return 'We did not hear a product name. Tap the microphone and try again.'
  if (reason === 'network') return 'Voice search is unavailable right now. You can type your search instead.'
  return 'Voice search could not start. You can type your search instead.'
}
