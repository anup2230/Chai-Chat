import { priceList } from "./events/series";
import { site } from "./site";

const { price, refundDays } = site.membership;

export const FAQ: readonly (readonly [string, string])[] = [
  ["What does it cost?", `Your biodata is free. Membership is a one-time $${price}. Event tickets: ${priceList()}.`],
  ["How often are events?", "Mix & Mingle is the first Friday of every month, for ages 21 to 35, starting January 8, 2027. Soul Sangam is in March, June, September and December. Garland Gala is in June and December."],
  ["Who writes my biodata?", "AI writes “About me” and “Looking for” from your answers. Your facts are copied exactly as you typed them. Read it through before you send it on."],
  ["Can I change it?", "If you gave a Gmail address, you can edit the Google Doc directly. Otherwise, reply to the email that brought your link and we'll help."],
  ["Can my parents fill it out?", "Yes, with your permission. Many families do this together. Use the email of the person who will attend, and add a parent's email to send them a copy."],
  ["Who can see my biodata?", "Anyone who has the link, so share it with people you trust. Your email and phone are printed only if you tick that box. We don't publish a member directory."],
  ["How do invites work?", "Creating a biodata adds the attendee's email to our Luma list. We invite people by city, age and event, and Luma sends the email."],
  ["Will an app match me?", "No. You meet people at the events."],
  ["Who can join?", "Single adults aged 18 and over. ChaiChat is made for Hindu and Indian singles, mostly in their 20s to 40s."],
  ["What if I never get an invite?", `Members who get no invite within ${refundDays} days are refunded the $${price} fee.`],
];
