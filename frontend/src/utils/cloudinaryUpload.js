/**
 * Uploads a file DIRECTLY from the browser to Cloudinary (the file never
 * passes through the Render server). Big files are sent in 20 MB chunks,
 * each chunk retried up to 3 times.
 *
 * sig = { cloudName, apiKey, timestamp, signature, folder } from GET /api/media/signature
 * onProgress(0..1)
 */
const CHUNK_SIZE = 20 * 1024 * 1024; // Cloudinary needs >= 5 MB per chunk (except the last)
const MAX_RETRIES = 3;

function postForm(url, formData, headers, onChunkProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v));
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onChunkProgress(e.loaded);
    };
    xhr.onload = () => {
      let data = {};
      try {
        data = JSON.parse(xhr.responseText);
      } catch {
        /* ignore */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else {
        const err = new Error(data?.error?.message || `Upload failed (HTTP ${xhr.status})`);
        err.fatal = xhr.status >= 400 && xhr.status < 500; // don't retry client errors
        reject(err);
      }
    };
    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(formData);
  });
}

export async function uploadToCloudinary(file, sig, onProgress = () => {}) {
  const resourceType = file.type.startsWith('video/') ? 'video' : 'image';
  const url = `https://api.cloudinary.com/v1_1/${sig.cloudName}/${resourceType}/upload`;
  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  const useChunks = file.size > CHUNK_SIZE;

  let start = 0;
  let result = null;

  while (start < file.size || (file.size === 0 && !result)) {
    const end = Math.min(start + CHUNK_SIZE, file.size);
    const chunk = useChunks ? file.slice(start, end) : file;

    const form = new FormData();
    form.append('file', chunk, file.name);
    form.append('api_key', sig.apiKey);
    form.append('timestamp', sig.timestamp);
    form.append('signature', sig.signature);
    form.append('folder', sig.folder);

    const headers = useChunks
      ? { 'X-Unique-Upload-Id': uniqueId, 'Content-Range': `bytes ${start}-${end - 1}/${file.size}` }
      : {};

    let attempt = 0;
    // eslint-disable-next-line no-constant-condition
    while (true) {
      try {
        result = await postForm(url, form, headers, (loaded) =>
          onProgress(Math.min(0.99, (start + loaded) / Math.max(file.size, 1)))
        );
        break;
      } catch (err) {
        attempt += 1;
        if (err.fatal || attempt >= MAX_RETRIES) throw err;
        await new Promise((r) => setTimeout(r, 1500 * attempt));
      }
    }

    if (!useChunks) break;
    start = end;
  }

  onProgress(1);
  if (!result?.public_id) throw new Error('Upload finished but Cloudinary did not return a file id.');
  return { ...result, resource_type: result.resource_type || resourceType };
}
