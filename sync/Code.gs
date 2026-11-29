/**
 * Patel Home — sync backend (Google Apps Script)
 *
 * Stores ONE encrypted blob in a file in your Google Drive.
 * The blob is encrypted in the browser with the family passcode,
 * so this script (and Google) only ever sees scrambled text.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me    Who has access: Anyone
 */

const FILE_NAME = 'patel-home-data.enc.json';
const MAX_BYTES = 2000000;

function doGet(e) {
  const props = PropertiesService.getScriptProperties();
  const file = getFile_(false);
  return json_({
    ok: true,
    rev: Number(props.getProperty('rev') || 0),
    blob: file ? file.getBlob().getDataAsString() : null
  });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ ok: false, error: 'busy' });
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.action !== 'put') return json_({ ok: false, error: 'bad action' });
    if (!body.token || typeof body.blob !== 'string') return json_({ ok: false, error: 'bad request' });
    if (body.blob.length > MAX_BYTES) return json_({ ok: false, error: 'too big' });

    const props = PropertiesService.getScriptProperties();
    const saved = props.getProperty('token');
    // First save sets the write token (derived from the passcode). After that it must match.
    if (!saved) props.setProperty('token', body.token);
    else if (saved !== body.token) return json_({ ok: false, error: 'wrong passcode' });

    const rev = Number(props.getProperty('rev') || 0);
    if (Number(body.rev) !== rev) return json_({ ok: false, error: 'conflict', rev: rev });

    const file = getFile_(true);
    file.setContent(body.blob);
    props.setProperty('rev', String(rev + 1));
    return json_({ ok: true, rev: rev + 1 });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/** Run this once from the editor if you ever change the family passcode (it wipes the board). */
function resetBoard() {
  const props = PropertiesService.getScriptProperties();
  props.deleteProperty('token');
  props.setProperty('rev', '0');
  const f = getFile_(false);
  if (f) f.setTrashed(true);
  props.deleteProperty('fileId');
}

function getFile_(create) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('fileId');
  if (id) {
    try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) return f; } catch (e) {}
  }
  if (!create) return null;
  const f = DriveApp.createFile(FILE_NAME, '', 'application/json');
  props.setProperty('fileId', f.getId());
  return f;
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
