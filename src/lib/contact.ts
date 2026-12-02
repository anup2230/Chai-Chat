/** Read at build time by the static legal pages. */
export function contactLine(): string {
  const email = process.env.CONTACT_EMAIL;
  return email
    ? `Email ${email}.`
    : "Reply to the email that delivered your biodata.";
}
