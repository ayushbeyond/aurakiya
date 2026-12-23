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
 *    The key needs these scopes: lists:write, profiles:write, subscriptions:write.
 *      KLAVIYO_FOUNDING_LIST_ID = the "Founding List" list ID, for sign-ups from /founding-list/. Use a separate
 *      list so they get their own confirmation email (email/founding-list.html), not the Founders' Club welcome.
 *    Keep it here only. Never put a private key in index.html, which anyone can read.
 *    If people signed up before Klaviyo was connected, choose syncPending in the toolbar and Run.
 * 4. Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone → Deploy.
 * 5. Copy the web app URL (it ends in /exec) into CONFIG.sheetEndpoint in index.html.
 * After any later change to this file: Deploy → Manage deployments → Edit → New version. The URL stays the same.
 * Reserve Nº 0001 for Daud by signing him up first.
 * Membership is open to everyone (no cap). Founding gifts are limited by orders at launch, not here.
 */
const SHEET = 'Founders';
const HEAD = ['Member No', 'First name', 'Email', 'Signed up (UTC)', 'Source', 'Landing page', 'Referrer', 'UTM source', 'UTM medium', 'UTM campaign', 'Klaviyo', 'Referred by (Nº)', 'UTM content', 'UTM term', 'Click ID', 'Traffic source'];
const SOURCE_COL = HEAD.indexOf('Source') + 1;
const KLAVIYO_COL = HEAD.indexOf('Klaviyo') + 1;

// GET ?count=1 → how many founding places are taken (for the live 'remaining' line)
function doGet() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const count = sh && sh.getLastRow() > 1 ? sh.getLastRow() - 1 : 0;
  return out({ ok: true, count: count });
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents || '{}');
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return out({ ok: false, error: 'invalid_email' });
    if (d.company_website) return out({ ok: true }); // honeypot

    const p = d.properties || {};
    const m = saveMember(email, String(d.first_name || '').trim().slice(0, 40), p);
    // Klaviyo runs after the lock is released, so a slow reply never holds up the next signup
    if (m.created || m.joined) setKlaviyoStatus(email, syncKlaviyo(email, m.name, m.no, p.signup_source, p.traffic_source));
    else if (m.named) { try { klaviyoProfile(email, m.name, m.no); } catch (err) { console.error(err); } }
    return out({ ok: true, member_no: pad(m.no), name: m.name, existing: !m.created });
  } catch (err) {
    console.error(err);
    return out({ ok: false, error: 'server' });
  }
}

// Saves the row and gives out the number. Locked, so two people never get the same number.
function saveMember(email, name, p) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
    if (sh.getLastRow() === 0) { sh.appendRow(HEAD); sh.setFrozenRows(1); }
    const rows = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues() : [];

    // Already a member? Same number. The name is added from the welcome screen after an email-only signup.
    const i = rows.findIndex((r) => String(r[2]).toLowerCase() === email);
    if (i >= 0) {
      const named = !!name && !rows[i][1];
      // Already joined through one page (Founders' Club or Founding List) and now the other: tag the same row
      const source = String(sh.getRange(i + 2, SOURCE_COL).getValue());
      const joined = !!p.signup_source && (isFoundingList(p.signup_source) ? !isFoundingList(source) : !isClub(source));
      if (joined) sh.getRange(i + 2, SOURCE_COL).setValue(text(source + ' + ' + p.signup_source));
      if (named) sh.getRange(i + 2, 2).setValue(text(name));
      SpreadsheetApp.flush();
      return { no: rows[i][0], name: String(rows[i][1] || name), created: false, named: named, joined: joined };
    }

    // Highest number + 1, so deleting a row never gives an existing number out twice
    const no = rows.reduce((max, r) => Math.max(max, Number(r[0]) || 0), 0) + 1;
    sh.appendRow([no, name, email, new Date().toISOString(), p.signup_source, p.landing_page, p.referrer, p.utm_source, p.utm_medium, p.utm_campaign, '', p.ref, p.utm_content, p.utm_term, p.fbclid || p.gclid || p.ttclid, p.traffic_source].map(text));
    SpreadsheetApp.flush();
    return { no: no, name: name, created: true, named: false };
  } finally {
    lock.releaseLock();
  }
}

// Visitors control these values: a leading = + - or @ must stay text and never run as a formula
function text(v) {
  if (typeof v === 'number') return v;
  const t = String(v || '').slice(0, 500);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function setKlaviyoStatus(email, status) {
  if (!status) return;
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  const i = sh.getRange(2, 3, sh.getLastRow() - 1, 1).getValues().findIndex((r) => String(r[0]).toLowerCase() === email);
  if (i >= 0) sh.getRange(i + 2, KLAVIYO_COL).setValue(status);
}

// Run by hand from the editor: sends everyone not yet marked 'synced' to Klaviyo.
// They join the list now, so a live welcome flow will email them.
function syncPending() {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET);
  if (!sh || sh.getLastRow() < 2) return;
  sh.getRange(2, 1, sh.getLastRow() - 1, HEAD.length).getValues().forEach((r) => {
    if (r[2] && r[KLAVIYO_COL - 1] !== 'synced') setKlaviyoStatus(String(r[2]).toLowerCase(), syncKlaviyo(r[2], r[1], r[0], r[4], r[HEAD.indexOf('Traffic source')]));
  });
}

function isFoundingList(source) { return /Founding List/.test(String(source || '')); }
function isClub(source) { return !source || /Homepage/.test(String(source)); }

function klaviyoSettings() {
  const props = PropertiesService.getScriptProperties();
  const get = (name) => (props.getProperty(name) || '').trim();
  const k = { key: get('KLAVIYO_PRIVATE_KEY'), club: get('KLAVIYO_LIST_ID'), founding: get('KLAVIYO_FOUNDING_LIST_ID') };
  return k.key && (k.club || k.founding) ? k : null;
}

function klaviyoPost(path, data) {
  return UrlFetchApp.fetch('https://a.klaviyo.com/api/' + path, {
    method: 'post', contentType: 'application/vnd.api+json', muteHttpExceptions: true,
    headers: { Authorization: 'Klaviyo-API-Key ' + klaviyoSettings().key, revision: '2026-10-15', accept: 'application/vnd.api+json' },
    payload: JSON.stringify({ data: data })
  }).getResponseCode();
}

// Profile with the founder number + name (used by the welcome email)
function klaviyoProfile(email, name, no, source, traffic) {
  if (!klaviyoSettings()) return 0;
  const properties = { founder_no: pad(no), edition: '001' };
  if (source) properties.signup_source = source;
  if (traffic) properties.traffic_source = traffic;
  return klaviyoPost('profile-import', { type: 'profile', attributes: { email: email, first_name: name || undefined, properties: properties } });
}

// Profile first, then the list for the page used, which triggers that list's email. Returns the sheet's status text.
function syncKlaviyo(email, name, no, source, traffic) {
  try {
    const k = klaviyoSettings();
    if (!k) return '';
    const lists = [];
    if (isClub(source)) lists.push(k.club);
    if (isFoundingList(source)) lists.push(k.founding);
    if (lists.some((id) => !id)) return 'list ID missing';
    const a = klaviyoProfile(email, name, no, source, traffic);
    if (a >= 300) return 'error ' + a;
    for (const id of lists) {
      const b = klaviyoPost('profile-subscription-bulk-create-jobs', {
        type: 'profile-subscription-bulk-create-job',
        attributes: { profiles: { data: [{ type: 'profile', attributes: { email: email, subscriptions: { email: { marketing: { consent: 'SUBSCRIBED' } } } } }] } },
        relationships: { list: { data: { type: 'list', id: id } } }
      });
      if (b >= 300) return 'error ' + b;
    }
    return 'synced';
  } catch (err) {
    console.error(err);
    return 'error';
  }
}

function pad(n) { return String(n).padStart(4, '0'); }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
