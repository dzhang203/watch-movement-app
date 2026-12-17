// Caseback view with the winding stem pointing right. Locations are estimates
// from Sellita plates 12–15 and Zenith Elite plates 11, 13, 16 and 25.
// The Oris and 9F diagrams illustrate function, without a pivot map.
export const layouts = {
  sellita: {
    barrel:[36,-60,72], train:[[-51,-58,42],[-35,-10,29],[0,0,42]],
    escape:[-38,33,27], fork:[-17,63], balance:[4,94,62]
  },
  zenith: {
    barrel:[49,-70,68], train:[[-28,-45,43],[-66,-36,32],[-84,0,32]],
    escape:[-93,34,23], fork:[-79,66], balance:[-44,89,50]
  },
  oris: {
    barrel:[-67,-47,49], second:[38,-67,49], train:[[54,20,40],[8,52,28],[0,83,29]],
    escape:[-44,68,21], fork:[-70,45], balance:[-99,20,38]
  }
};

export function trainKey(id) {
  if(id==='seiko')return [
    [[-75,-45],'Battery','Powers the oscillator, control circuit and motor.'],
    [[31,-79],'Quartz & IC','The circuit counts crystal oscillations and compensates for temperature.'],
    [[-46,53],'Coil & motor','Two rapid pulses supply enough torque to move the long hands.'],
    [[66,72],'Seconds drive','The pair of pulses looks like a single step of the central seconds hand.'],
    [[95,12],'Reduction train','Slower gearing turns the minute and hour hands. The calendar taps this slower rotation.']
  ];
  const m=layouts[id];
  const zenith=id==='zenith', oris=id==='oris';
  const seconds=zenith?'9 o’clock':oris?'6 o’clock':'the center';
  const items=[
    [m.barrel,oris?'Twin barrels':'Barrel',oris?'Two springs in series store five days of energy.':'The spring turns the barrel drum. Its outer teeth drive the first pinion.'],
    [m.train[0],'Great wheel · minutes','The slow end of the train feeds the dial-side motion works. The minute hand fits on the central cannon pinion. Its gearing also drives the hour wheel and date.'],
    [m.train[1],zenith?'Double third wheel':'Third wheel',zenith?'Zenith lists a double third wheel and pinion (210). It transmits drive to the off-center seconds wheel.':'A large wheel drives a smaller pinion on the next shaft, increasing speed.'],
    [m.train[2],'Fourth wheel · seconds',`One revolution per minute drives seconds at ${seconds}.`],
    [m.escape,'Escape wheel','The pallets alternately stop and release this wheel, letting the train advance in steps.'],
    [m.fork,'Pallet fork','The fork passes a small impulse from the escape wheel to the balance on each beat.'],
    [m.balance,'Balance & hairspring','Four full swings per second give eight beats. The spring returns the balance toward center.']
  ];
  if(zenith||oris)items.push([oris?m.second:[103,-57],'Power reserve',zenith?
    'The dial-side differential compares winding with unwinding. A reduction train moves the reserve hand near two. The marker shows its barrel input.':
    'The barrels also supply the reserve reading. The indicator is on the rear bridge, on a 0–120 hour scale.']);
  return items;
}

export function displayKey(id) {
  const oris=id==='oris', zenith=id==='zenith';
  const calendar={
    sellita:'The date driver (37) indexes the ring (41). A jumper holds the new numeral in the window.',
    zenith:'An intermediate date wheel (2543) feeds the date finger drive (2615). On the 03.1125.685 the window sits between four and five.',
    seiko:'The driver tensions a spring. A cam releases the lever to snap the ring forward one position.',
    oris:'The calendar indexes a central pointer by one of 31 divisions. The numbered scale stays still.'
  };
  return [
    [[0,0],'Minute hand · 1 hour',id==='seiko'?'The motor train drives the central minute hand through its own axis. The counts below illustrate the reduction principle.':'The minute hand fits on the cannon pinion. Its friction coupling lets you move the hands when setting the time.'],
    [[33,0],'Minute wheel · 3 hours','In this example a 15-tooth pinion drives 45 teeth. The wheel turns backward at a third of the speed. Its smaller pinion turns with it.'],
    [[-23,9],'Hour hand · 12 hours','That 12-tooth pinion drives a 48-tooth hour wheel on a sleeve around the minute shaft. Two reversals restore the direction. The reductions multiply to 3 × 4 = 12.'],
    [[-47,-63],'Calendar drive · 24 hours','Two turns of the hour wheel give one turn of the calendar driver. Watch the red marker reach the rim once per day.'],
    [oris?[0,142]:zenith?[102,102]:[144,0],oris?'Pointer date':'Date ring',calendar[id]]
  ];
}
