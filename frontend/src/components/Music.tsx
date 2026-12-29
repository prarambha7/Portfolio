import { createContext, useContext, useRef, useState, type ReactNode } from 'react'
import { LoaderCircle, Music2, RotateCw } from 'lucide-react'

type Playback = 'paused' | 'loading' | 'playing' | 'error'
const Player = createContext<{ state: Playback; toggle: () => void } | null>(null)
const song = {
  title: 'Californication',
  artist: 'Red Hot Chili Peppers',
  src: '/audio/californication.mp3',
}
const trackName = song.title + ' — ' + song.artist

// Both controls share a single player that survives navigation and theme changes.
export function MusicProvider({ children }: { children: ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null)
  const [state, setState] = useState<Playback>('paused')

  async function toggle() {
    const track = audio.current
    if (!track) return
    if (!track.paused) {
      track.pause()
      return
    }
    if (!track.src || track.error) {
      track.src = song.src
      track.volume = 0.5
    }
    setState('loading')
    try {
      await track.play()
    } catch (error) {
      // Pausing before the network request finishes also rejects play().
      if (!(error instanceof DOMException && error.name === 'AbortError')) setState('error')
    }
  }

  return (
    <Player.Provider value={{ state, toggle }}>
      <audio
        ref={audio}
        loop
        preload="none"
        onPlaying={() => {
          setState('playing')
          if ('mediaSession' in navigator && 'MediaMetadata' in window) {
            navigator.mediaSession.metadata = new MediaMetadata({ title: song.title, artist: song.artist })
          }
        }}
        onPause={() => setState('paused')}
        onError={() => setState('error')}
      />
      {children}
    </Player.Provider>
  )
}

export function MusicButton() {
  const player = useContext(Player)
  if (!player) return null
  const { state, toggle } = player
  const label = {
    paused: 'Play music',
    playing: 'Pause music',
    loading: 'Cancel loading music',
    error: 'Retry music',
  }[state]

  return (
    <button
      type="button"
      className="music"
      onClick={toggle}
      aria-label={label}
      aria-description={trackName}
      title={label + ' · ' + trackName}
    >
      {state === 'playing' ? (
        <span className="equalizer" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
          <i />
        </span>
      ) : state === 'loading' ? (
        <LoaderCircle size={18} className="sending" aria-hidden="true" />
      ) : state === 'error' ? (
        <RotateCw size={18} aria-hidden="true" />
      ) : (
        <Music2 size={18} aria-hidden="true" />
      )}
      <span className="music-label">{state === 'loading' ? 'Loading…' : label}</span>
    </button>
  )
}
