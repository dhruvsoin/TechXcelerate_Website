// Sends ONE test email, to the address you type. It does not touch the database.
//   node email-helper/test.mjs yourname@gmail.com
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const to = process.argv[2];
if (!to?.includes("@")) {
  console.log("Type your email after the command:  node email-helper/test.mjs yourname@gmail.com");
  process.exit(1);
}

const env = parseEnv(readFileSync(new URL("../.env.local", import.meta.url), "utf8"));
if (!env.MAIL_HELPER_URL || !env.MAIL_HELPER_SECRET) {
  console.log("MAIL_HELPER_URL or MAIL_HELPER_SECRET is missing in .env.local");
  process.exit(1);
}

const response = await fetch(env.MAIL_HELPER_URL, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    secret: env.MAIL_HELPER_SECRET,
    to: [to],
    subject: "TechXcelerate 2027: test email",
    body: "Hello,\n\nThis is a test email from the TechXcelerate website.\nIf you can read it, email is working.\n\nTechXcelerate 2027",
    html: '<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto"><div style="background:#0b1530;color:#fff;padding:18px 24px;font-size:20px;font-weight:bold">TechXcelerate 2027</div><div style="border:1px solid #e3e8f0;padding:20px 24px"><p style="color:#15803d;font-weight:bold">Test email</p><p>If you can see the dark blue bar above, the new design works.</p></div></div>',
  }),
});
const answer = await response.json().catch(() => ({}));
console.log(answer.ok ? "Sent. Check the inbox (and the Spam folder)." : `Not sent: ${answer.error ?? "no answer from the helper"}`);
