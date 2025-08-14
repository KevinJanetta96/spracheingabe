const WEBHOOK_URL = 'https://n8n.finestcloud.de/webhook/58956677-c60b-4269-b19b-2edfe1d22a12';

export const sendAudioToWebhook = async (audioBlob, metadata = {}) => {
  try {
    const formData = new FormData();
    
    // Determine file extension based on MIME type
    const getFileExtension = (mimeType) => {
      if (mimeType.includes('mp4')) return 'mp4';
      if (mimeType.includes('mpeg')) return 'mpeg';
      if (mimeType.includes('wav')) return 'wav';
      if (mimeType.includes('webm')) return 'webm';
      if (mimeType.includes('ogg')) return 'ogg';
      if (mimeType.includes('m4a')) return 'm4a';
      if (mimeType.includes('mp3')) return 'mp3';
      return 'audio'; // fallback
    };

    const fileExtension = getFileExtension(audioBlob.type);
    const fileName = `speech_${Date.now()}.${fileExtension}`;
    
    formData.append('audio', audioBlob, fileName);
    formData.append('language', metadata.language || 'de-DE');
    formData.append('sessionId', metadata.sessionId || (
      (typeof crypto !== 'undefined' && crypto.randomUUID) 
        ? crypto.randomUUID() 
        : Math.random().toString(36).substring(2, 15)
    ));
    formData.append('startedAt', metadata.startedAt || new Date().toISOString());
    
    if (metadata.durationMs) {
      formData.append('durationMs', metadata.durationMs.toString());
    }

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      body: formData,
      headers: {
        'X-Client': 'web-app'
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${response.statusText}${errorText ? ' - ' + errorText : ''}`);
    }

    let result;
    try {
      result = await response.json();
    } catch {
      result = { ok: true, message: 'Audio successfully sent' };
    }

    return result;

  } catch (error) {
    console.error('Webhook send error:', error);
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Netzwerkfehler - bitte Internetverbindung prüfen');
    } else if (error.message.includes('413')) {
      throw new Error('Audio-Datei zu groß - bitte kürzere Aufnahme versuchen');
    } else if (error.message.includes('401') || error.message.includes('403')) {
      throw new Error('Nicht autorisiert - bitte Administrator kontaktieren');
    } else {
      throw new Error(`Upload fehlgeschlagen: ${error.message}`);
    }
  }
};

export const sendTextToWebhook = async (text, metadata = {}) => {
  try {
    const payload = {
      text,
      language: metadata.language || 'de-DE',
      startedAt: metadata.startedAt || new Date().toISOString(),
      sessionId: metadata.sessionId || crypto.randomUUID(),
      ...metadata
    };

    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Client': 'web-app'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${response.statusText}${errorText ? ' - ' + errorText : ''}`);
    }

    let result;
    try {
      result = await response.json();
    } catch {
      result = { ok: true, message: 'Text successfully sent' };
    }

    return result;

  } catch (error) {
    console.error('Webhook send error:', error);
    throw new Error(`Upload fehlgeschlagen: ${error.message}`);
  }
};