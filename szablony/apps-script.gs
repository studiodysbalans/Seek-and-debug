// SZKIELET, NIESPRAWDZONY: oryginał działa na koncie Google i nie był tu kopiowany.
// Pasuje do kontraktu z kontakt.js. Porównaj z działającym skryptem przed użyciem.
// Script Properties: SEKRET, ODBIORCA. Wdrożenie: aplikacja internetowa, wykonuj jako ja, dostęp: każdy.
function doPost(e) {
  var odp = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var p = PropertiesService.getScriptProperties();
    var d = JSON.parse(e.postData.contents);
    var sekret = p.getProperty('SEKRET');
    if (!sekret || d.sekret !== sekret) return odp({ ok: false });
    var tresc = Object.keys(d.pola || {}).map(function (k) { return k + ':\n' + d.pola[k]; }).join('\n\n');
    var mail = { to: p.getProperty('ODBIORCA'), subject: d.temat || 'Wiadomość ze strony', body: tresc };
    if (d.email) mail.replyTo = d.email;
    MailApp.sendEmail(mail);
    return odp({ ok: true });
  } catch (err) {
    console.error(err);
    return odp({ ok: false });
  }
}
