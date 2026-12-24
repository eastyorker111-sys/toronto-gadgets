/**
 * Toronto Gadgets: sends the cart reminder email (one per cart, only to shoppers who ticked the box).
 * Runs as torontogadgets1001@gmail.com every 15 minutes, 9 AM to 8 PM Toronto. The website decides who
 * is due and writes the email (worker/cart-reminders.ts); this only sends it. See docs/cart-reminders.md.
 */
var CART_MAIL = {
  mailbox: 'torontogadgets1001@gmail.com',
  url: 'https://torontogadgets.com/api/shop/cart-mail',
  keyName: 'CARTMAIL_KEY',
  perRun: 5,
  keepForOrders: 30 // of Gmail's 100 script emails a day, left for tracking and TG Networking emails
};

// Step 1: makes the private key and logs only its fingerprint, which goes in the site's database.
function setupCartReminders() {
  cartMailAccount_();
  var props = PropertiesService.getScriptProperties(), key = props.getProperty(CART_MAIL.keyName);
  if (!key) { key = Utilities.getUuid() + Utilities.getUuid(); props.setProperty(CART_MAIL.keyName, key); }
  console.log('Fingerprint: ' + Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, key)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join(''));
}

// Step 2: turns the sending on.
function startCartReminders() {
  cartMailAccount_();
  if (!ScriptApp.getProjectTriggers().some(function (x) { return x.getHandlerFunction() === 'sendCartReminders'; }))
    ScriptApp.newTrigger('sendCartReminders').timeBased().everyMinutes(15).create();
}

// Turns the sending off. Nothing else is changed.
function stopCartReminders() {
  ScriptApp.getProjectTriggers().forEach(function (x) { if (x.getHandlerFunction() === 'sendCartReminders') ScriptApp.deleteTrigger(x); });
}

function sendCartReminders() {
  cartMailAccount_();
  var hour = Number(Utilities.formatDate(new Date(), 'America/Toronto', 'H'));
  if (hour >= 9 && hour < 20) sendDueCartReminders_(CART_MAIL.perRun);
}

// Sends the next due reminder now, at any hour. For testing with your own cart.
function testCartReminder() {
  cartMailAccount_();
  sendDueCartReminders_(1);
}

function sendDueCartReminders_(max) {
  var key = PropertiesService.getScriptProperties().getProperty(CART_MAIL.keyName);
  if (!key) return;
  for (var i = 0; i < max && MailApp.getRemainingDailyQuota() > CART_MAIL.keepForOrders; i++) {
    var res = UrlFetchApp.fetch(CART_MAIL.url, {method: 'post', headers: {Authorization: 'Bearer ' + key}, muteHttpExceptions: true});
    if (res.getResponseCode() !== 200) { console.error('Cart mail: website answered ' + res.getResponseCode()); return; }
    var mail = JSON.parse(res.getContentText()).mail;
    if (!mail) return;
    MailApp.sendEmail({to: mail.to, name: 'Toronto Gadgets', replyTo: CART_MAIL.mailbox, subject: mail.subject, body: mail.text, htmlBody: mail.html});
  }
}

function cartMailAccount_() {
  if (Session.getEffectiveUser().getEmail().toLowerCase() !== CART_MAIL.mailbox) throw new Error('Run this as ' + CART_MAIL.mailbox);
}
