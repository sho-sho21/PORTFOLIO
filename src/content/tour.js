// The SHOSHO walkthrough: 14 steps, each one real screen on a phone and on a
// computer (public/tour/<img>-phone.webp and -desktop.webp).
// Shown inside the Asoterik headquarters and on the SHOSHO case page.
import { SITE } from './site.js';

export const TOUR = [
  { part: 'Getting in', steps: [
    { img: '01-invite', title: 'Open the invitation', text: 'Type a name and use the fingerprint or face your phone already knows. There is no password to make up.' },
    { img: '03-first', title: 'The first screen is a quote', text: 'No tour and no empty dashboard. The app opens on one sentence with gaps to fill in.' },
  ] },
  { part: 'One-sentence quote', steps: [
    { img: '04-filled', title: 'Fill in the sentence, and the paper writes itself', text: 'Ravi Kumar wants 12 wool shawls at ₹2,400 each. The total, ₹28,800, is worked out while you type.' },
    { img: '05-link', title: 'Get a link to send', text: '“Send on WhatsApp” opens WhatsApp with the message already written. You press send, so nothing goes out by itself.' },
  ] },
  { part: 'The yes', steps: [
    { img: '06-customer', title: 'What the customer sees', text: 'The quote opens in any browser, with nothing to install and no account. They type their name, tick the box and accept.' },
    { img: '07-accepted', title: 'Accepted', text: 'The paper is stamped, and the customer can keep a PDF.' },
    { img: '08-home', title: 'The owner sees it at once', text: '“Ravi Kumar accepted ₹28,800” is waiting on Home, with a button that turns it into an invoice.' },
  ] },
  { part: 'By voice', steps: [
    { img: '10-orb', title: 'Tap the orb and speak', text: 'SHOSHO listens, answers aloud and listens again, until the owner says “that’s all”.' },
    { img: '11-orb-invoice', title: '“Turn Ravi’s quote into an invoice”', text: 'SHOSHO drafts it and reads it back. The invoice is issued only after the owner says yes.' },
  ] },
  { part: 'Getting paid', steps: [
    { img: '13-pay', title: 'The customer pays by UPI', text: 'A button opens their UPI app, or there is a code to scan. The money goes straight to the business.' },
    { img: '14-claimed', title: '“I have paid”', text: 'SHOSHO is honest here: it says that the business still has to check.' },
    { img: '15-claim', title: 'The owner checks and records it', text: 'The payment reference is there to compare with the bank. “It has not arrived” is just as easy to press.' },
    { img: '17-paid', title: 'Paid', text: 'The customer’s link now shows a balance of ₹0.' },
  ] },
  { part: 'Help', steps: [
    { img: '18-help', title: 'A person to ask', text: 'A question goes to a person on the SHOSHO team, and the answer arrives in the same place.' },
  ] },
];

export const TOUR_STEPS = TOUR.flatMap((p) => p.steps);

export function renderTour(esc) {
  const B = SITE.base;
  let n = 0;
  const screen = (s, kind, w, h) => `<button type="button" class="tour__${kind}" data-tour-zoom aria-label="${esc(`${s.title}: enlarge the ${kind === 'phone' ? 'phone' : 'computer'} screen`)}"><img src="${B}tour/${s.img}-${kind}.webp" width="${w}" height="${h}" alt="${esc(`${s.title}, on a ${kind === 'phone' ? 'phone' : 'computer'}`)}" loading="lazy" decoding="async"></button>`;
  return `
  <div class="tour" data-tour role="group" aria-label="SHOSHO, step by step">
    <div class="tour__parts">${TOUR.map((p) => { const at = n; n += p.steps.length; return `<button type="button" data-tour-go="${at}" data-tour-len="${p.steps.length}"${at ? '' : ' aria-current="step"'}>${esc(p.part)}</button>`; }).join('')}</div>
    <ol class="tour__steps">${TOUR_STEPS.map((s, i) => `
      <li data-tour-step${i ? '' : ' class="is-on"'}>
        <div class="tour__screens">${screen(s, 'desktop', 1500, 938)}${screen(s, 'phone', 780, 1688)}</div>
        <div class="tour__words"><h4>${esc(s.title)}</h4><p>${esc(s.text)}</p></div>
      </li>`).join('')}
    </ol>
    <div class="tour__bar">
      <button type="button" class="tour__btn" data-tour-back disabled>Back</button>
      <span class="tour__count" aria-live="polite" data-tour-count>1 of ${TOUR_STEPS.length}</span>
      <button type="button" class="tour__btn tour__btn--main" data-tour-next>Next step</button>
    </div>
    <p class="tour__note">Real screens from SHOSHO on 30 December 2026. The people, the business and the amounts are made up.</p>
  </div>`;
}
