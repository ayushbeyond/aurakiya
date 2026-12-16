/**
 * AURAKIYA Founders' Club: lightweight signup store (Google Sheets + Apps Script).
 * No servers, no monthly cost. Every signup is saved in a private Google Sheet and
 * gets the next founder number (0001, 0002…). Optional: also adds them to Klaviyo.
 *
 * Setup (about 10 minutes, once):
 * 1. In the AURAKIYA Google account, create a Google Sheet named "AURAKIYA Founders".
 * 2. Extensions → Apps Script → paste this file → Save.
 * 3. (Optional, when Klaviyo exists) Project Settings → Script properties:
 *      KLAVIYO_PRIVATE_KEY = pk_…      KLAVIYO_LIST_ID = the Founders' Club list ID
 * 4. Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → Deploy.
 * 5. Copy the web app URL into CONFIG.sheetEndpoint in v3/index.html.
 * Reserve Nº 0001 for Daud by signing him up first.
 * FOUNDING_LIMIT is a real cap: past it, signups go to a Waitlist sheet with no number.
 */
const FOUNDING_LIMIT = 500; // keep in step with CONFIG.foundingLimit on the page
const SHEET = 'Founders';
const HEAD = ['Member No', 'First name', 'Email', 'Signed up (UTC)', 'Source', 'Landing page', 'Referrer', 'UTM source', 'UTM medium', 'UTM campaign', 'Klaviyo', 'Referred by (Nº)'];

// GET ?count=1 → how many founding places are taken (for the live 'remaining' line)
function doGet() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const count = sh && sh.getLastRow() > 1 ? sh.getLastRow() - 1 : 0;
  return out({ ok: true, count: count, limit: FOUNDING_LIMIT });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out({ ok: false, error: 'invalid_email' });
    if (d.company_website) return out({ ok: true }); // honeypot

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }

    // Already a member? Return the same number.
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];
    const found = rows.find((r) => String(r[2]).toLowerCase() === email);
    if (found) return out({ ok: true, member_no: pad(found[0]), name: found[1], existing: true });

    const p0 = d.properties || {};
    if (rows.length >= FOUNDING_LIMIT) {
      const wl = ss.getSheetByName('Waitlist') || ss.insertSheet('Waitlist');
      if (wl.getLastRow() === 0) wl.appendRow(['First name', 'Email', 'Joined (UTC)', 'Referred by (Nº)']);
      wl.appendRow([String(d.first_name || '').trim().slice(0, 40), email, new Date().toISOString(), p0.ref || '']);
      return out({ ok: true, waitlist: true });
    }
    const no = rows.length + 1;
    const name = String(d.first_name || '').trim().slice(0, 40);
    const p = d.properties || {};
    let klaviyo = '';
    try { klaviyo = toKlaviyo(email, name, no, p) || ''; } catch (err) { klaviyo = 'error'; }
    sh.appendRow([no, name, email, new Date().toISOString(), p.signup_source || '', p.landing_page || '', p.referrer || '', p.utm_source || '', p.utm_medium || '', p.utm_campaign || '', klaviyo, p.ref || '']);
    return out({ ok: true, member_no: pad(no), name: name });
  } catch (err) {
    return out({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

function toKlaviyo(email, name, no, p) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('KLAVIYO_PRIVATE_KEY'), list = props.getProperty('KLAVIYO_LIST_ID');
  if (!key || !list) return '';
  const headers = { Authorization: 'Klaviyo-API-Key ' + key, revision: '2026-10-15', accept: 'application/vnd.api+json' };
  // 1) profile with the founder number + name (used by the welcome email)
  UrlFetchApp.fetch('https://a.klaviyo.com/api/profile-import', {
    method: 'post', contentType: 'application/vnd.api+json', headers, muteHttpExceptions: true,
    payload: JSON.stringify({ data: { type: 'profile', attributes: { email: email, first_name: name || undefined, properties: { founder_no: pad(no), edition: '001', signup_source: p.signup_source || '' } } } })
  });
  // 2) subscribe to the Founders' Club list (triggers the welcome flow)
  const r = UrlFetchApp.fetch('https://a.klaviyo.com/api/profile-subscription-bulk-create-jobs', {
    method: 'post', contentType: 'application/vnd.api+json', headers, muteHttpExceptions: true,
    payload: JSON.stringify({ data: { type: 'profile-subscription-bulk-create-job', attributes: { profiles: { data: [{ type: 'profile', attributes: { email: email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } }] } }, relationships: { list: { data: { type: 'list', id: list } } } } })
  });
  return r.getResponseCode() < 300 ? 'synced' : 'error ' + r.getResponseCode();
}

function pad(n) { return String(n).padStart(4, '0'); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
