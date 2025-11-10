const convertGoogleDriveLink = (link, apiBase) => {
  if (!link) return '';
  const fileId = link.match(/(?:id=|\/d\/)([a-zA-Z0-9_-]+)/)?.[1];
  return fileId ? `${apiBase}/api/audio/stream?file_id=${fileId}` : link;
};

const convertGoogleDriveImageLink = (link) => {
  if (!link) {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23334155"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="24" fill="%2394a3b8"%3EPleaseSleep%3C/text%3E%3C/svg%3E';
  }
  
  let fileId = null;
  let match = link.match(/\/d\/([a-zA-Z0-9_-]+)/);
  if (match) fileId = match[1];
  
  if (!fileId) {
    match = link.match(/[?&]id=([a-zA-Z0-9_-]+)/);
    if (match) fileId = match[1];
  }
  
  if (!fileId) {
    return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect width="400" height="300" fill="%23334155"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="24" fill="%2394a3b8"%3EPleaseSleep%3C/text%3E%3C/svg%3E';
  }
  
  return `http://localhost:8000/api/image/proxy?file_id=${fileId}`;
};

const formatTime = (seconds) => {
  if (isNaN(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};