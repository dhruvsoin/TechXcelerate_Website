// TechXcelerate email helper.
// This code does NOT run in the website. Copy all of it into a project at script.google.com
// while signed in to the event Gmail. The website then asks it to send emails.
// It can only SEND email. It cannot read the mailbox.

// Run this once from the editor. It asks for permission to send, and creates a secret word
// that only the website will know.
function setup() {
  var store = PropertiesService.getScriptProperties();
  var secret = store.getProperty("SECRET");
  if (!secret) {
    secret = Utilities.getUuid() + Utilities.getUuid();
    store.setProperty("SECRET", secret);
  }
  console.log("Emails left today: " + MailApp.getRemainingDailyQuota());
  console.log("MAIL_HELPER_SECRET=" + secret);
}

// The website calls this.
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var secret = PropertiesService.getScriptProperties().getProperty("SECRET");
    if (!secret || data.secret !== secret) return answer(false, "not allowed");

    var people = [].concat(data.to).slice(0, 10);
    if (MailApp.getRemainingDailyQuota() < people.length) return answer(false, "daily limit reached");

    // One email each, so nobody sees another person's address.
    people.forEach(function (address) {
      var mail = { to: address, subject: data.subject, body: data.body, name: "TechXcelerate 2027" };
      if (data.html) mail.htmlBody = data.html; // the designed version; "body" is the plain-text backup
      MailApp.sendEmail(mail);
    });
    return answer(true);
  } catch (error) {
    console.error(error);
    return answer(false, "could not send");
  }
}

function answer(ok, error) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok, error: error })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
