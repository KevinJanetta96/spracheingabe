# Spracheingabe Web-App

Eine einfache Web-Anwendung für Sprachaufnahmen, die Audio-Dateien an einen n8n-Webhook sendet.

## Funktionen

- **Mikrofonaufnahme**: Start/Stop per Klick auf das Mikrofon-Icon
- **Live-Feedback**: Timer und Wellenform-Animation während der Aufnahme
- **Audio-Vorschau**: Möglichkeit, die Aufnahme vor dem Senden anzuhören
- **Webhook-Integration**: Upload der Audio-Datei an n8n-Webhook
- **Status-Feedback**: Visuelle Rückmeldung für Erfolg/Fehler-Zustände
- **Responsive Design**: Mobile-first mit Tailwind CSS

## Tech Stack

- **Frontend**: React 18 + Vite
- **Styling**: Tailwind CSS
- **Audio API**: MediaDevices.getUserMedia + MediaRecorder
- **Deployment**: Statische SPA

## Installation & Start

```bash
npm install
npm run dev
```

Die App läuft dann auf `http://localhost:5173`

## Webhook-Integration

Die App sendet Audio-Dateien als multipart/form-data an:
`https://n8n.finestcloud.de/webhook/58956677-c60b-4269-b19b-2edfe1d22a12`

**Payload:**
- `audio`: Audio-Blob (webm/ogg/mp4)
- `language`: "de-DE" 
- `sessionId`: UUID
- `startedAt`: ISO timestamp
- `durationMs`: Geschätzte Dauer

## Browser-Kompatibilität

- Chrome/Edge: ✅ (webm/opus)
- Firefox: ✅ (ogg/opus)  
- Safari: ✅ (mp4/aac)

Mikrofon-Berechtigung erforderlich.
