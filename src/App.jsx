import { useState, useRef } from 'react'
import { useAudioRecorder } from './hooks/useAudioRecorder'
import { sendAudioToWebhook } from './services/webhookService'
import logoFinestcloud from './assets/logoFinestcloud.png'

function App() {
  const [uploadStatus, setUploadStatus] = useState('idle'); // idle, uploading, success, error
  const [statusMessage, setStatusMessage] = useState('')
  const [sessionId] = useState(() => {
    // Fallback for older browsers that don't support crypto.randomUUID()
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID()
    }
    // Simple UUID v4 fallback
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8)
      return v.toString(16)
    })
  })
  const audioRef = useRef(null)
  
  const {
    isRecording,
    audioBlob,
    recordingTime,
    error: recordingError,
    startRecording,
    stopRecording,
    resetRecording,
  } = useAudioRecorder()

  const handleStartRecording = async () => {
    setUploadStatus('idle')
    setStatusMessage('')
    await startRecording()
  }

  const handleSendAudio = async () => {
    if (!audioBlob) return

    setUploadStatus('uploading')
    setStatusMessage('Wird gesendet...')

    try {
      const result = await sendAudioToWebhook(audioBlob, {
        sessionId,
        language: 'de-DE',
        durationMs: audioBlob.size / 1000, // rough estimate
        startedAt: new Date().toISOString()
      })

      setUploadStatus('success')
      setStatusMessage('') // Keine doppelte Anzeige
      
      setTimeout(() => {
        resetRecording()
        setUploadStatus('idle')
        setStatusMessage('')
      }, 3000)

    } catch (error) {
      setUploadStatus('error')
      setStatusMessage(error.message)
    }
  }

  const playAudio = () => {
    if (audioBlob && audioRef.current) {
      const audioUrl = URL.createObjectURL(audioBlob)
      audioRef.current.src = audioUrl
      audioRef.current.play()
    }
  }

  const getStatusColor = () => {
    switch (uploadStatus) {
      case 'uploading': return 'text-blue-600'
      case 'success': return 'text-green-600'
      case 'error': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-800 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Logo top left */}
      <div className="absolute top-6 left-6 z-20">
        <img 
          src={logoFinestcloud} 
          alt="Finestcloud Logo" 
          className="h-64 w-auto opacity-80 hover:opacity-100 transition-opacity duration-300"
        />
      </div>

      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-72 h-72 bg-gray-600 rounded-full mix-blend-multiply filter blur-xl animate-pulse"></div>
        <div className="absolute top-0 right-4 w-72 h-72 bg-gray-500 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-20 w-72 h-72 bg-gray-400 rounded-full mix-blend-multiply filter blur-xl animate-pulse animation-delay-4000"></div>
      </div>

      <div className="bg-gray-900/40 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-lg border border-gray-700/30 relative z-10">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-3 tracking-tight">
            Spracheingabe
          </h1>
          <p className="text-white/80 mb-12 text-lg">
            Klicken Sie auf das Mikrofon zum Aufnehmen
          </p>

          <div className="space-y-8">
            <div className="flex justify-center">
              <div className="relative">
                {/* Outer ring animation for recording */}
                {isRecording && (
                  <div className="absolute inset-0 rounded-full border-4 border-red-400 animate-ping"></div>
                )}
                {isRecording && (
                  <div className="absolute inset-0 rounded-full border-2 border-red-300 animate-ping animation-delay-1000"></div>
                )}
                
                <button
                  onClick={isRecording ? stopRecording : handleStartRecording}
                  disabled={uploadStatus === 'uploading'}
                  className={`
                    relative w-32 h-32 rounded-full flex items-center justify-center text-white transition-all duration-500 shadow-2xl
                    ${isRecording 
                      ? 'bg-gradient-to-br from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 scale-110' 
                      : 'bg-gradient-to-br from-gray-700 to-gray-900 hover:from-gray-600 hover:to-gray-800 hover:scale-110'
                    }
                    ${uploadStatus === 'uploading' ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}
                    border-4 border-gray-600/50 hover:border-gray-500/70
                  `}
                >
                  <svg className="w-12 h-12 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                    {isRecording ? (
                      <rect x="8" y="8" width="8" height="8" rx="2"/>
                    ) : (
                      <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/>
                    )}
                  </svg>
                  {!isRecording && (
                    <svg className="absolute w-12 h-12 drop-shadow-lg" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17 11c0 2.761-2.239 5-5 5s-5-2.239-5-5H5c0 3.866 3.134 7 7 7v2h-4v2h10v-2h-4v-2c3.866 0 7-3.134 7-7h-2Z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            {isRecording && (
              <div className="text-center">
                <div className="text-3xl font-mono font-bold text-white mb-4 drop-shadow-lg">
                  ⏱️ {recordingTime}
                </div>
                <div className="flex justify-center mb-4">
                  <div className="flex space-x-2">
                    {[...Array(5)].map((_, i) => (
                      <div
                        key={i}
                        className="w-3 h-8 bg-gradient-to-t from-red-400 to-red-200 rounded-full animate-pulse"
                        style={{
                          animationDelay: `${i * 0.15}s`,
                          animationDuration: '0.6s',
                          height: `${20 + Math.sin(i * 0.8) * 12}px`
                        }}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-white/70 text-sm">🎵 Aufnahme läuft...</p>
              </div>
            )}

            {audioBlob && !isRecording && (
              <div className="space-y-6">
                <div className="bg-gray-800/50 rounded-2xl p-4 backdrop-blur-sm border border-gray-600/30">
                  <p className="text-gray-200 text-sm mb-2">✅ Aufnahme bereit</p>
                  <p className="text-gray-400 text-xs mb-3">
                    Format: {audioBlob.type.split(';')[0].replace('audio/', '').toUpperCase()}
                  </p>
                  <div className="flex justify-center space-x-3">
                    <button
                      onClick={playAudio}
                      className="px-6 py-3 bg-gray-700/50 text-white rounded-xl hover:bg-gray-600/50 transition-all duration-300 flex items-center space-x-2 backdrop-blur-sm border border-gray-600/30 hover:scale-105"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"/>
                      </svg>
                      <span className="font-medium">Anhören</span>
                    </button>
                    <button
                      onClick={resetRecording}
                      className="px-6 py-3 bg-gray-800/50 text-white rounded-xl hover:bg-gray-700/50 transition-all duration-300 backdrop-blur-sm border border-gray-600/30 hover:scale-105"
                    >
                      🔄 Neu aufnehmen
                    </button>
                  </div>
                </div>

                <button
                  onClick={handleSendAudio}
                  disabled={uploadStatus === 'uploading'}
                  className={`
                    w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform
                    ${uploadStatus === 'uploading'
                      ? 'bg-gray-600/50 cursor-not-allowed scale-95'
                      : uploadStatus === 'success'
                      ? 'bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 scale-105 shadow-2xl'
                      : uploadStatus === 'error'
                      ? 'bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 hover:scale-105 shadow-xl'
                      : 'bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-600 hover:to-gray-800 hover:scale-105 shadow-2xl'
                    } text-white active:scale-95 border border-gray-600/30
                  `}
                >
                  {uploadStatus === 'uploading' && (
                    <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white inline" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                  )}
                  {uploadStatus === 'uploading' ? '📤 Wird gesendet...' :
                   uploadStatus === 'success' ? '✅ Erfolgreich gesendet!' :
                   uploadStatus === 'error' ? '🔄 Nochmal versuchen' :
                   '🚀 Audio senden'}
                </button>
              </div>
            )}

            {(recordingError || statusMessage) && (
              <div className={`text-center p-4 rounded-2xl border backdrop-blur-sm ${
                recordingError 
                  ? 'bg-red-900/20 border-red-600/30 text-red-300' 
                  : uploadStatus === 'success'
                  ? 'bg-green-900/20 border-green-600/30 text-green-300'
                  : uploadStatus === 'error'
                  ? 'bg-red-900/20 border-red-600/30 text-red-300'
                  : 'bg-gray-800/20 border-gray-600/30 text-gray-300'
              }`}>
                <div className="flex items-center justify-center space-x-2">
                  {recordingError && <span>⚠️</span>}
                  {uploadStatus === 'success' && <span>✅</span>}
                  {uploadStatus === 'error' && <span>❌</span>}
                  <span className="font-medium">{recordingError || statusMessage}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <audio ref={audioRef} style={{ display: 'none' }} />
    </div>
  )
}

export default App
