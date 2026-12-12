/**
 * DANEY STORE — receives orders from the website and adds one row per order.
 *
 * SETUP (one time, about 5 minutes):
 * 1. Create a new Google Sheet (sheets.new) and name it "Daney Store Orders".
 * 2. Menu: Extensions → Apps Script. Delete what is there and paste this whole file.
 * 3. Change SECRET below to a long random word only you know (letters and numbers).
 * 4. Click Deploy → New deployment → type "Web app":
 *      Execute as: Me      Who has access: Anyone
 *    Click Deploy, allow the permissions, and copy the Web app URL.
 * 5. In Netlify → Environment variables add:
 *      SHEET_WEBHOOK_URL = the Web app URL
 *      SHEET_SECRET      = the same word as SECRET below
 * If you change this script later: Deploy → Manage deployments → Edit → Version: New version.
 */
const SECRET = 'CHANGE-ME-to-a-long-random-word';
const STATUSES = ['جديد', 'مؤكد', 'تم الشحن', 'تم التسليم', 'ملغي'];
const HEADERS = ['التاريخ', 'رقم الطلب', 'الحالة', 'الاسم', 'الهاتف', 'المحافظة', 'العنوان', 'المنتجات', 'عدد القطع',
                 'المجموع', 'الخصم', 'التوصيل', 'الإجمالي', 'طريقة الدفع', 'ملاحظات'];

function doPost(e) {
  try {
    const o = JSON.parse(e.postData.contents);
    if (o.secret !== SECRET) return out({ ok: false, error: 'forbidden' });
    const lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      const sheet = getSheet();
      const items = o.items.map(i => `${i.name}${i.options ? ' (' + i.options + ')' : ''}${i.size ? ' – ' + i.size : ''} ×${i.qty}`).join('\n');
      const c = o.customer, t = o.totals;
      sheet.appendRow([new Date(), o.no, STATUSES[0], c.name, "'" + c.phone, c.gov, c.addr, items,
                       o.items.reduce((a, i) => a + i.qty, 0), t.sub, t.disc, t.ship, t.total, o.payment || '', c.note || '']);
      const row = sheet.getLastRow();
      sheet.getRange(row, 3).setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).build());
      sheet.getRange(row, 8).setWrap(true);
    } finally { lock.releaseLock(); }
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('الطلبات');
  if (!sheet) {
    sheet = ss.insertSheet('الطلبات');
    sheet.setRightToLeft(true);
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#e51e28').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm');
    sheet.getRange('J:M').setNumberFormat('#,##0');
    sheet.setColumnWidth(7, 220); sheet.setColumnWidth(8, 300);
  }
  return sheet;
}

function out(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
