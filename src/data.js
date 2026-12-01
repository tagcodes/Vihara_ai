// Sample data for the concept. Only the Baltimore home is a real listing (facts checked on vihara.ai, 28 Nov 2026).
// All bid amounts in this demo are made up.
const H = 3600e3, D = 24 * H
const now = Date.now()
const day = (d, hourET = 11) => { const t = new Date(now + d * D); t.setUTCHours(hourET + 5, 0, 0, 0); return t.getTime() }

export const PAL = {
  brick: { wall: '#8C4A3A', wall2: '#6F3D31', roof: '#4A4A4F', trim: '#F1EBE0', door: '#2F3B4A' },
  sage: { wall: '#A9B9A2', roof: '#4B4E55', trim: '#F7F4EE', door: '#7A2E2E' },
  sand: { wall: '#E3D2B4', roof: '#6B5546', trim: '#FFFFFF', door: '#2F4B5E' },
  blue: { wall: '#9DB4C9', roof: '#3E4652', trim: '#FAFAF7', door: '#B5452F' },
  cream: { wall: '#EFE6D2', roof: '#5C4A3F', trim: '#FFFFFF', door: '#24412F' },
  redbrick: { wall: '#9A4E3E', roof: '#3F3F45', trim: '#F4EFE6', door: '#1F2B3A' },
  gray: { wall: '#C9CCCF', roof: '#2F3540', trim: '#FFFFFF', door: '#C2873A' },
}

export const LISTINGS = [
  { id: 'baltimore-monument', real: true, address: '2529-2531 E Monument St', city: 'Baltimore', state: 'MD', zip: '21205', type: 'Rowhome', style: 'row', pal: PAL.brick,
    beds: 3, baths: 1, sqft: 2363, year: 1890, lot: '0.03 ac', stories: 3, photos: 44, status: 'upcoming', start: Date.UTC(2026, 11, 12, 16, 0), end: Date.UTC(2026, 11, 12, 20, 15),
    startBid: 15000, bid: 15000, bids: 0, watching: 37, cashOnly: true, occupancy: 'Not stated', heating: 'None listed', inspection: 'None before sale', closeDays: 30,
    blurb: 'A three-story brick rowhome in East Baltimore, built in 1890. Bank-owned and sold as-is. Heating is listed as "None", so plan for real repairs. A good fit for a cash investor who likes older homes.' },
  { id: 'fresno-larkspur', address: '1147 Larkspur Ln', city: 'Fresno', state: 'CA', zip: '93727', type: 'Single family', style: 'ranch', pal: PAL.sand,
    beds: 3, baths: 2, sqft: 1420, year: 1978, lot: '0.16 ac', stories: 1, photos: 26, status: 'live', start: now - 2 * H, end: now + 47 * 60e3,
    startBid: 120000, bid: 168000, bids: 23, watching: 112, cashOnly: true, occupancy: 'Vacant', heating: 'Central', inspection: 'None before sale', closeDays: 30,
    blurb: 'Single-story ranch on a quiet street with a two-car garage. Vacant. Roof age unknown. Sold as-is.' },
  { id: 'detroit-grand', address: '615 W Grand Blvd', city: 'Detroit', state: 'MI', zip: '48216', type: 'Single family', style: 'colonial', pal: PAL.redbrick,
    beds: 4, baths: 2, sqft: 2210, year: 1924, lot: '0.12 ac', stories: 2, photos: 31, status: 'live', start: now - 1 * H, end: now + 2 * H + 14 * 60e3,
    startBid: 40000, bid: 61000, bids: 14, watching: 64, cashOnly: true, occupancy: 'Vacant', heating: 'Boiler', inspection: 'None before sale', closeDays: 30,
    blurb: 'Classic 1920s brick colonial with original trim and a full basement. Needs updating throughout.' },
  { id: 'shreveport-cedar', address: '88 Cedar Hollow Rd', city: 'Shreveport', state: 'LA', zip: '71106', type: 'Single family', style: 'bungalow', pal: PAL.sage,
    beds: 3, baths: 1, sqft: 1180, year: 1949, lot: '0.21 ac', stories: 1, photos: 18, status: 'upcoming', start: day(4), end: day(4) + 4 * H,
    startBid: 35000, bid: 35000, bids: 0, watching: 22, cashOnly: true, occupancy: 'Occupied', heating: 'Wall units', inspection: 'None before sale', closeDays: 30,
    blurb: 'Craftsman bungalow with a deep front porch and big yard. Occupied, so you cannot see inside.' },
  { id: 'bakersfield-maple', address: '3902 Maple Ridge Dr', city: 'Bakersfield', state: 'CA', zip: '93306', type: 'Single family', style: 'two', pal: PAL.blue,
    beds: 4, baths: 3, sqft: 2050, year: 2004, lot: '0.18 ac', stories: 2, photos: 40, status: 'upcoming', start: day(7), end: day(7) + 4 * H,
    startBid: 210000, bid: 210000, bids: 0, watching: 58, cashOnly: false, occupancy: 'Vacant', heating: 'Central', inspection: 'Interior photos available', closeDays: 45,
    blurb: 'Newer two-story home with an attached garage. Vacant with interior photos. Financing may work on this one: check with your lender first.' },
  { id: 'batonrouge-bayou', address: '455 Bayou Rd', city: 'Baton Rouge', state: 'LA', zip: '70808', type: 'Single family', style: 'ranch', pal: PAL.gray,
    beds: 3, baths: 2, sqft: 1610, year: 1986, lot: '0.22 ac', stories: 1, photos: 22, status: 'upcoming', start: day(9), end: day(9) + 4 * H,
    startBid: 65000, bid: 65000, bids: 0, watching: 19, cashOnly: true, occupancy: 'Vacant', heating: 'Central', inspection: 'None before sale', closeDays: 30,
    blurb: 'Brick-front ranch with a carport and large backyard. Some water staining on ceilings in photos.' },
  { id: 'sanantonio-pecan', address: '1820 Pecan St', city: 'San Antonio', state: 'TX', zip: '78210', type: 'Single family', style: 'bungalow', pal: PAL.cream,
    beds: 2, baths: 1, sqft: 960, year: 1938, lot: '0.11 ac', stories: 1, photos: 15, status: 'upcoming', start: day(14), end: day(14) + 4 * H,
    startBid: 48000, bid: 48000, bids: 0, watching: 27, cashOnly: true, occupancy: 'Not stated', heating: 'Window units', inspection: 'None before sale', closeDays: 30,
    blurb: 'Small 1930s cottage close to downtown. A starter flip or rental.' },
  { id: 'stockton-sunset', address: '9031 Sunset Vista Ct', city: 'Stockton', state: 'CA', zip: '95209', type: 'Single family', style: 'two', pal: PAL.sand,
    beds: 5, baths: 3, sqft: 2680, year: 1999, lot: '0.20 ac', stories: 2, photos: 36, status: 'upcoming', start: day(11), end: day(11) + 4 * H,
    startBid: 260000, bid: 260000, bids: 0, watching: 41, cashOnly: false, occupancy: 'Vacant', heating: 'Central', inspection: 'Interior photos available', closeDays: 45,
    blurb: 'Large family home on a cul-de-sac. Vacant. Financing may work: ask your lender before you register.' },
  { id: 'modesto-orchard', address: '742 Orchard Way', city: 'Modesto', state: 'CA', zip: '95350', type: 'Single family', style: 'ranch', pal: PAL.sage,
    beds: 3, baths: 2, sqft: 1350, year: 1965, lot: '0.17 ac', stories: 1, photos: 20, status: 'upcoming', start: day(18), end: day(18) + 4 * H,
    startBid: 140000, bid: 140000, bids: 0, watching: 16, cashOnly: true, occupancy: 'Occupied', heating: 'Central', inspection: 'None before sale', closeDays: 30,
    blurb: 'Mid-century ranch near shops and schools. Occupied: you may need to handle move-out after closing.' },
]

export const STATES = { CA: 'California', LA: 'Louisiana', MD: 'Maryland', MI: 'Michigan', TX: 'Texas', NY: 'New York' }

export const FAQ = [
  ['How does an online auction work?', 'You look and learn first, with no account. When you are ready, you register to bid with just your email and a few questions. On auction day you bid from your phone or laptop. Each bid goes up by at least the next step shown. If someone bids in the last 2 minutes, the clock adds 2 more minutes so nobody gets sniped. If you win, a named person walks you to closing.'],
  ['Can I use a mortgage?', 'For most homes here, no. There is no inspection and only about 30 days to close, which most lenders will not accept. Homes marked "Financing may work" are the exception. Always talk to your lender before you register.'],
  ['Is anyone living there?', 'Each listing says Vacant, Occupied or Not stated. Bank-owned homes can still have someone living in them. If it says Not stated, ask us and we will say plainly what we know and what we don\'t.'],
  ['Can I see inside?', 'Usually not. Homes are sold as-is with no inspection before the sale. That is why every listing has a truth box and a repair range on the deal sheet.'],
  ['Is this real or a scam?', 'We never ask for money or bank details by email or text, and you do not need an account to look. Before you ever send money, call the title company on a number you find yourself.'],
  ['What if I win and change my mind?', 'Winning is a commitment, and backing out can cost you money. That is why we want you to use "Can I buy this?", read the deal sheet and ask questions first. Never bid blind.'],
  ['Will you call me?', 'Only if you ask. Email is the default. Texts only go to people who tick "text me reminders".'],
]

// Team dashboard sample data
export const PIPE = [
  { name: 'Example: Dana R.', src: 'Pass it on', home: 'Baltimore', stage: 'Cash-ready', when: 'Now', next: 'Asked for a call Tue' },
  { name: 'Example: Luis M.', src: 'Attorney partner', home: 'Fresno', stage: 'Registered', when: 'Now', next: 'Bidding live today' },
  { name: 'Example: Priya K.', src: 'Auction 101', home: 'Detroit', stage: 'Cash-ready', when: '30 days', next: 'Watch-along Sat' },
  { name: 'Example: Tom W.', src: 'Facebook ad', home: 'Shreveport', stage: 'Learning', when: 'Not sure', next: 'Auction 101 Thu' },
  { name: 'Example: Grace O.', src: 'Send to partner', home: 'Bakersfield', stage: 'Cash-ready', when: 'Now', next: 'Deal sheet sent' },
  { name: 'Example: Ben A.', src: 'Facebook ad', home: 'Stockton', stage: 'Good drop', when: 'Loan', next: 'Alerts for financeable homes' },
]
