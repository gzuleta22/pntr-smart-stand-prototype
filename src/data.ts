import type { ButtonId } from './state'

export const BIZ = {
  name: 'MIAMI FADE CO.',
  legal: 'MIAMI FADE CO. LLC',
  phone: '+1 (305) 555-0142',
  phoneRaw: '+13055550142',
  email: 'hello@miamifadeco.com',
  zelle: 'pay@miamifadeco.com',
  street: '2520 NW 2nd Ave',
  city: 'Miami',
  region: 'FL',
  zip: '33127',
  website: 'https://miamifadeco.com',
  ig: '@miamifadeco',
  wifiName: 'MiamiFade_Guest_5G',
  wifiPass: 'FreshCut305!',
  slug: 'pntr.link/miami-fade',
  domain: 'tap.miamifadeco.com',
}

export const ACCENTS = [
  { name: 'Matte Gold', hex: '#C9A65C' },
  { name: 'Platinum', hex: '#E5E7EB' },
  { name: 'Miami Teal', hex: '#2DD4BF' },
  { name: 'Rose', hex: '#F43F5E' },
  { name: 'Cobalt', hex: '#60A5FA' },
]

export const BUTTON_META: Record<ButtonId, { owner: string; urlLabel?: string; note?: string }> = {
  review: { owner: 'Leave a Google Review', urlLabel: 'Google review link' },
  pay: { owner: 'Pay Us', note: 'Zelle · Venmo · Cash App · Apple Pay' },
  wifi: { owner: 'Guest Wi-Fi', note: 'MiamiFade_Guest_5G' },
  book: { owner: 'Book Next Cut', urlLabel: 'Booking URL' },
  instagram: { owner: 'Instagram', urlLabel: 'Instagram URL' },
  contact: { owner: '1-Tap Save Contact (vCard)', note: 'Miami_Fade_Co.vcf' },
}

export function vcardText(): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:;Miami Fade Co.;;;',
    'FN:MIAMI FADE CO.',
    'ORG:MIAMI FADE CO. LLC',
    'TEL;TYPE=WORK,VOICE:' + BIZ.phoneRaw,
    'EMAIL;TYPE=WORK:' + BIZ.email,
    'ADR;TYPE=WORK:;;' + BIZ.street + ';' + BIZ.city + ';' + BIZ.region + ';' + BIZ.zip + ';USA',
    'URL:' + BIZ.website,
    'X-SOCIALPROFILE;TYPE=instagram:https://instagram.com/miamifadeco',
    'NOTE:Saved from the MIAMI FADE CO. smart stand (Powered by PNTR Studio)',
    'END:VCARD',
  ].join('\r\n') + '\r\n'
}

export function downloadVcard() {
  const blob = new Blob([vcardText()], { type: 'text/vcard;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'Miami_Fade_Co.vcf'
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

export const DNS_EMAIL = [
  'Subject: DNS record for our new tap page (tap.miamifadeco.com)',
  '',
  'Hi! Could you please add this DNS record for miamifadeco.com?',
  '',
  'Type:   CNAME',
  'Host:   tap',
  'Value:  cname.pntr.link',
  'TTL:    Auto (or 3600)',
  '',
  'This points tap.miamifadeco.com to our PNTR Studio smart stand page. SSL is issued automatically once the record is live, so nothing else is needed on your side.',
  '',
  'Thanks!',
  'Miami Fade Co.',
].join('\n')
