export const chapters = [
  {
    short: 'Mainspring', name: 'Mainspring & barrel', layer: 3, key: 'barrel',
    summary: 'A coiled steel ribbon stores the energy that keeps the watch running. As it relaxes, it turns the toothed barrel and drives the next wheel.',
    role: 'The barrel supplies torque. The balance and escapement set the pace.',
    detail: 'The crown can wind the barrel arbor by hand. When you wear the watch, the rotor swings and its reversing wheels let motion in either direction wind that same arbor. A slipping bridle lets the outer end of the spring slide against the barrel wall when fully wound.'
  },
  {
    short: 'Gear train', name: 'Going train', layer: 3, key: 'train',
    summary: 'The barrel drives the off-center great wheel, then the third and fourth wheels. Each large wheel turns the smaller pinion on the next arbor, increasing speed as torque falls.',
    role: 'The fourth wheel turns once per minute and carries the central seconds hand.',
    detail: 'From the fourth wheel, torque reaches the escape wheel. The gear ratios link the rate set by the escapement to the rotation speeds needed at the dial.'
  },
  {
    short: 'Escapement', name: 'Escape wheel & pallet fork', layer: 3, key: 'escape',
    summary: 'The fork’s two ruby pallets alternately lock and release the escape wheel. On each release, the wheel pushes the fork, which gives the balance a small impulse.',
    role: 'Locking stops the train from running freely. The impulses replace energy the balance loses to friction and air resistance.',
    detail: 'The balance’s roller jewel moves the fork to unlock a pallet. The next pallet catches the wheel after it advances. Alternating lock, unlock and impulse gives the Swiss lever escapement its familiar tick and tock.'
  },
  {
    short: 'Balance', name: 'Balance & hairspring', layer: 2, key: 'balance',
    summary: 'The balance swings back and forth. Its hairspring coils and uncoils, pulling it back toward center each time.',
    role: 'Four full oscillations per second give eight beats per second, or 28,800 vibrations per hour.',
    detail: 'The balance’s inertia and the hairspring’s stiffness set the oscillation rate. Errors in that rate accumulate into a watch that gains or loses time. Pulling the crown to the time-setting position stops the balance so the seconds can be synchronized.'
  },
  {
    short: 'Hands', name: 'Motion works & hands', layer: 5, key: 'hands',
    summary: 'The cannon pinion carries the minute hand. It drives the minute wheel, which turns the hour wheel at one-twelfth the speed.',
    role: 'The minute hand goes around once per hour, the hour hand once every 12 hours, and the central seconds hand once per minute.',
    detail: 'The cannon pinion’s friction fit lets the setting train move the hands from the crown. Stacked coaxially, the central seconds arbor, cannon pinion and hour wheel drive the three hands independently.'
  },
  {
    short: 'Date', name: 'Calendar drive & date ring', layer: 4, key: 'date',
    summary: 'On the dial side, the hour wheel drives the calendar. A date-driving finger indexes the numbered ring by one position each day.',
    role: 'The date jumper locates the ring between changes so the numeral stays centered in the dial window.',
    detail: 'The calendar drive makes one revolution in 24 hours, which is why the date changes only once for every two laps of the hour hand. The crown’s quick-set position moves the date ring through a separate correction train.'
  }
];

export const movements = {
  sellita: {
    name: 'Sellita SW200-1', tab: 'Sellita SW200-1', type: 'AUTOMATIC MECHANICAL', figure: 'SW200-1 · DATE VERSION',
    description: 'A widely used Swiss automatic with central seconds, quick-set date and a conventional Swiss lever escapement.',
    finish: 'The illustration uses a D4-style rhodium finish with a striped rotor, circular-grained plate and blued screws. Sellita supplies multiple decoration grades.',
    stats: [['Reserve', '41 hours typical'], ['Rate', '4 Hz'], ['Jewels', '26'], ['Casing Ø', '25.60 mm'], ['Height','4.60 mm'], ['Seconds','Central']],
    sources: [['Sellita technical documentation', 'https://www.sellita.ch/scripts/calibres/images/DocTec_SW200-1_7.pdf'], ['Sellita finish catalog', 'https://sellita.ch/images/documents/Catalogue2024_ENG.pdf#page=12']],
    layers: [[0,'Rotor','Automatic winding','The weighted rotor swings in either direction and transmits motion to the winding train.'],[1,'Winding works','Reversing wheels','The paired reversers send either direction of rotor rotation into the winding train.'],[2,'Bridges','Bridges & balance','Bridges locate the upper pivots. The balance and its hairspring oscillate at 4 Hz.'],[3,'Going train','Barrel & going train','The great wheel sits off center. The fourth wheel sits in the middle, where its shaft carries the sweep seconds hand.'],[4,'Date ring','Date ring','The dial-side calendar advances a numbered ring daily. A jumper centers each date.'],[5,'Hands','Central hands','The dial shows hours, minutes and sweep seconds on concentric arbors.']]
  },
  zenith: {
    name: 'Zenith Elite 685', tab: 'Zenith Elite 685', type: 'AUTOMATIC MECHANICAL', figure: 'ELITE 685 · 03.1125.685',
    description: 'The Elite routes seconds to nine via a double third wheel and a long-pivot fourth wheel. A separate dial-side mechanism tracks the reserve.',
    finish: 'The 03.1125.685 has curved bands across the bridges, gilt lettering and a solid rotor with a repeating engraved pattern. The small star sits above the Zenith name.',
    stats: [['Reserve', 'Over 50 hours'], ['Rate', '4 Hz'], ['Jewels', '38'], ['Casing Ø', '25.60 mm'], ['Guide height', '4.48 mm'], ['Seconds','At nine']],
    sources: [['03.1125.685 · dial & caseback photos', 'https://www.europeanwatch.com/watch/zenith-031125685-elite-power-reserve-ss-silver-dial-58232'], ['Zenith Elite service documentation', 'https://www.boley.de/downloads/063e8788ae234a8d8eb7443a995eb2fa/ZENITH-672.pdf#page=11'], ['Reserve assembly · p. 16','https://www.boley.de/downloads/063e8788ae234a8d8eb7443a995eb2fa/ZENITH-672.pdf#page=16'], ['685 parts index','https://www.boley.de/en/caliber/watchmovements/685/13675.zenith']],
    layers: [[0,'Rotor','Engraved rotor','A ball-bearing rotor with a heavy outer rim winds the mainspring through the automatic train.'],[1,'Winding works','Automatic winding bridge','Pawl winding wheels transmit the rotor’s motion to the winding train in either direction.'],[2,'Bridges','Decorated bridges & balance','Fine stripes and polished bevels catch the light across the thin bridges supporting the train and oscillator.'],[3,'Going train','Barrel & going train','The barrel drives a 4 Hz mechanical train. A separate reserve mechanism tracks how much wind remains.'],[6,'Reserve train','Power-reserve differential','The 9550 differential combines winding and running inputs. Reduction wheels carry the result to the reserve hand between plates 9602/1 and 9602/2.'],[4,'Date ring','Instantaneous date','The calendar advances the date ring in a quick jump. Window placement varies with the watch reference.'],[5,'Hands','Small seconds & reserve','The 03.1125.685 has small seconds at nine, a reserve scale in the upper right and an angled date between four and five.']]
  },
  oris: {
    name: 'Oris Calibre 473', tab: 'Oris Calibre 473', type: 'HAND-WOUND MECHANICAL', figure: 'CALIBRE 473 · BIG CROWN POINTER DATE',
    description: 'A hand-wound movement with two sequential barrels, a rear power-reserve display and a central pointer date.',
    finish: 'Broad silver-toned satin-brushed bridges, bright beveled edges and ruby-colored jewels give the visible movement its character.',
    stats: [['Reserve', '120 hours'], ['Rate', '4 Hz'], ['Diameter', '30 mm'], ['Calendar', 'Pointer date']],
    sources: [['Oris Calibre 473', 'https://www.oris.ch/en-LK/worldoforis/movements/calibre-473'], ['Oris illustrated movement feature', 'https://image.oris.ch/data/34806_momentsintime.pdf#page=22']],
    layers: [[1,'Reserve display','Rear reserve display','A bridge-side hand shows the remaining reserve on a 0–120 hour scale through the caseback.'],[2,'Bridges','Satin bridges & balance','Bridges support the barrel and train pivots. The balance oscillates at 4 Hz.'],[3,'Twin barrels','Sequential twin barrels','Crown winding loads the paired springs. The two barrels supply a total of five days of running time.'],[4,'Calendar','Pointer-date drive','The calendar indexes a central date hand, which reads against the numbered scale around the dial.'],[5,'Hands','Pointer date & small seconds','The hours, minutes and pointer date are central. The small-seconds hand sits at six.']]
  },
  seiko: {
    name: 'Grand Seiko 9F82', tab: 'Grand Seiko 9F82', type: 'THERMOCOMPENSATED QUARTZ', figure: '9F82 · SBGV245',
    description: 'The SBGV245 uses the 9F82, with a temperature-compensated quartz reference, twin-pulse motor and instant date.',
    finish: 'A gold-colored shield and plate surround the silver battery. The sealed gear-train area is designed to keep out dust during battery changes.',
    stats: [['Accuracy', '±10 sec/year'], ['Battery', 'Approx. 3 years'], ['Quartz', '32,768 Hz'], ['Calendar', 'Instant date']],
    sources: [['Grand Seiko SBGV245', 'https://www.grand-seiko.com/us-en/collections/sbgv245j'], ['9F calendar and hand drive','https://www.grand-seiko.com/uk-en/collections/movement/quartz'], ['Grand Seiko construction & finishing', 'https://www.grand-seiko.com/sg-en/worldofgrandseiko/manufacture/shinshuwatchstudio']],
    layers: [[0,'Battery','Silver-oxide battery','The button cell supplies electricity to the oscillator, control circuit and motor.'],[1,'Circuit & coil','Quartz, IC & motor coil','A quartz crystal sets the reference. The circuit compensates for temperature and sends two quick motor pulses per second.'],[2,'Shield','Gold-colored protective shield','The shield protects the gear train against dust during battery replacement.'],[3,'Reduction train','Motor & reduction train','The motor turns the hand train, and a spring-loaded wheel takes up backlash to reduce seconds-hand shudder.'],[4,'Date ring','Instant date','The calendar driving mechanism releases stored spring tension to advance the date rapidly.'],[5,'Hands','Central hands','The motor’s closely spaced pulses produce one visible seconds step and enough torque for substantial hands.']]
  }
};
