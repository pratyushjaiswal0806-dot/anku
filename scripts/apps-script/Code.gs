// Google Apps Script web app that stores briefs in a Google Sheet.
//
// Setup:
// 1. Create a Google Sheet (any name). Extensions → Apps Script, paste this file.
// 2. Project Settings → Script properties → add SECRET = a long random string.
//    Use the same value as BRIEFS_SECRET in Vercel.
// 3. Deploy → New deployment → Web app.
//    Execute as: Me. Who has access: Anyone.
// 4. Copy the web app URL into Vercel as BRIEFS_SHEET_URL.
//
// Re-deploy (Manage deployments → edit → new version) after any change here.

const SHEET_NAME = 'briefs';
const HEADERS = ['submittedAt', 'name', 'brand', 'email', 'services', 'timeline', 'message'];

function secret_() {
  return PropertiesService.getScriptProperties().getProperty('SECRET');
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  return sh;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const body = JSON.parse((e.postData && e.postData.contents) || '{}');
  if (!secret_() || body.secret !== secret_()) return json_({ error: 'forbidden' });
  if (body.action !== 'append' || !body.brief) return json_({ error: 'bad request' });

  const brief = body.brief;
  sheet_().appendRow(HEADERS.map((h) => String(brief[h] || '')));
  return json_({ ok: true });
}

function doGet(e) {
  if (!secret_() || e.parameter.secret !== secret_()) return json_({ error: 'forbidden' });
  if (e.parameter.action !== 'list') return json_({ error: 'bad request' });

  const values = sheet_().getDataRange().getValues();
  const head = values.shift();
  const briefs = values
    .map((row) => Object.fromEntries(head.map((h, i) => [h, row[i]])))
    .reverse(); // newest first
  return json_({ briefs });
}
