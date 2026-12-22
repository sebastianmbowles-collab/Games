// Words and data from the DAY SHIFT game bible by Sebastian Bowles.
export const DAYS = [null,
  { n: 'Monday', t: 'CHAPTER 1: FIRST DAY' }, { n: 'Tuesday', t: 'CHAPTER 2: THE REFURBISHMENT' }, { n: 'Wednesday', t: 'CHAPTER 3: THE IDENTIFICATION ERROR' }, { n: 'Thursday', t: 'CHAPTER 4: THE ARCHIVE' }, { n: 'Friday', t: 'CHAPTER 5: CLOSING TIME' }]
// kinds: E employee, A animatronic, C corporate, R recording, P photograph. rec = part of the Reclaim archive.
export const KIND = { E: 'Employee document', A: 'Animatronic record', C: 'Corporate record', R: 'Audio recording', P: 'Photograph' }
export const DOCS = {
  e1: ['E', 'Staff notice: smiling', 1, [72.6, 10.6], 'All staff must smile within 5 metres of a customer. Staff must NOT smile within 5 metres of Balloon Boy. He takes it as an invitation.'],
  e2: ['E', 'Your liability agreement', 1, [44.6, 53.8], 'Page 9 of 9: "The Company regrets, in advance, anything that happens." Somebody has drawn a small sad face next to it.'],
  e3: ['E', 'Note taped in a locker', 2, [62.3, 13], '"If FazTrack shows ten dots, do not tell the supervisor. I told the supervisor."'],
  e4: ['E', 'Maintenance report 114', 2, [70.4, 15.9], 'Parts fitted to unit BONNIE: left arm (replaced x4), voice box (replaced x3), memory core (NOT replaced. NOT new. Do not ask).'],
  e5: ['E', 'Email: the extra employee', 3, [72.4, 5.8], '"Please remove [NAME BLACKED OUT] from the staff list. Please also remove the fact that we removed them."'],
  a1: ['A', 'Freddy: personality file', 1, [50.5, 15.1], 'LEADERSHIP 9/10. KINDNESS 10/10. Source of data: "carried over". Carried over from where is not stated.'],
  a2: ['A', "Chica and Mr. Cupcake: schedule", 2, [18.5, 60], 'Mr. Cupcake has his own diagnostic profile. At 3:00 AM each night it says: AWAKE. LISTENING.'],
  a3: ['A', 'Foxy: refurbishment history', 2, [17.6, 38.6], 'Navigation chip holds maps of FIVE buildings. Four of them have been closed for years. He still knows the way.'],
  a4: ['A', 'Marionette: music box log', 3, [66.9, 26.6], 'Tune played at 9:41. Tune is not in the library. Marionette stopped moving until it finished.'],
  a5: ['A', 'Fredbear and Springbonnie: old script', 3, [65.4, 38.8], 'A comedy routine for THREE performers. The third name has been scorched off the page.'],
  a6: ['A', 'Polly: overheard list', 4, [15.6, 28.2], '41 phrases Polly repeats that were never said in Pizza Land. Number 41: "Is he still warm?"'],
  c1: ['C', 'Reclaim Initiative: summary', 2, null, '"Why build new characters when the old ones already know how to be loved?" Goal: recover old animatronic parts, clean them, use them again.', 'rec'],
  c2: ['C', 'ShockSuit error log', 3, [19.6, 4.6], 'The same false alarm rang for MONTHS before Pizza Land opened. Reply from head office: "Turn the volume down."'],
  c3: ['C', 'ShockSuit database order', 3, null, 'The suits do not search a list of criminals. They search a list of old STAFF. The list is dated long before ShockSuits existed.', 'rec'],
  c4: ['C', 'Parts manifest', 4, [117.6, 14.4], 'Nine performers, built with parts from five closed restaurants. Tenth crate: "RABBIT. FIRE DAMAGE. DO NOT DISPLAY. DO NOT DISCARD."', 'rec'],
  c5: ['C', 'Missing maintenance records', 4, [124.4, 17], 'Here are all the reports that vanished from the staff system. Every one ends the same way: "Unit remembers."', 'rec'],
  c6: ['C', 'Budget meeting notes', 1, [70.2, 7.2], 'Cost of new safety system: 4 million. Cost of posters saying ALL NEW, ALL SAFE: 40. Decision: posters.'],
  r1: ['R', 'Tape: "Test show, no audience"', 2, [30, 13], '(Clapping.) "There is nobody in the seats, so who is clapping?" (Clapping stops.)'],
  r2: ['R', 'Tape: engineer, night 12', 4, [104.5, 21.4], '"We wiped him three times. Each time, he waited until we finished, and then he said our names."', 'rec'],
  r3: ['R', 'Tape: unidentified signal', 4, [111.5, 10.6], '(Hum. Then, very quietly, the Prize Corner melody, played on something that is not a music box.)'],
  r4: ['R', 'Tape: old birthday party', 1, [9.2, 53.5], '"Happy birthday!" A bear laughs. It is exactly Freddy\'s laugh. The tape is thirty years old.'],
  p1: ['P', 'The incorrect photograph', 3, [21.2, 10.6], 'Pizza Land before it was refurbished. Nine characters wave. Behind them, in the doorway, there are two more ears.', 'rec'],
  p2: ['P', 'Old Pirate Cove', 2, [26.2, 30], 'A smaller stage, a torn curtain, and Foxy. The back of the photo says: "He was so happy to be moved."'],
  p3: ['P', 'Refurbishment day', 4, [110.4, 27], 'Workers in masks unload nine crates. The shadow on the wall shows ten.'],
}
export const MSGS = [null,
  [['Supervisor', 'Welcome to the Faz-family, Oliver! Smile! It is in your contract.'], ['HR', 'Your liability agreement has been filed. In a very deep drawer.']],
  [['Supervisor', 'Bonnie needs FazCare today. And somebody saw a man with a lantern near the children. Stay close to them.'], ['Kitchen', 'Who keeps moving Mr. Cupcake?? He was in the FRIDGE.']],
  [['FazNet', 'ShockSuit Network update installed. Known problems: some.'], ['Supervisor', 'If an alarm rings, look calm. Customers can smell fear, and it puts them off pizza.']],
  [['Unknown', 'they moved the reports. go down.'], ['Supervisor', 'The basement is off limits. There is no basement.']],
  [['FazNet', 'W̵a̷rning: FazTrack found 10 units. FazTrack found 9 units. FazTrack found 1 unit.'], ['Supervisor', 'Last shift of the week! Please fix everything by noon.'], ['Unknown', 'he knows your name now']]]
export const CREDITS = (makers) => [
  ['h', "FIVE NIGHTS AT FREDDY'S: DAY SHIFT"], ['s', 'The fun never ends. Even after closing time.'], ['h', 'Created and directed by'], ['b', 'Sebastian Bowles'], ['s', 'Story, world, characters and game bible'],
  ['h', 'Based on Five Nights at Freddy\'s by'], ['b', 'Scott Cawthon'], ['s', 'Who created Freddy, Bonnie, Chica, Foxy, the Marionette, Balloon Boy, Fredbear, Springbonnie and the whole FNAF world'],
  ['h', 'Programming, stand-in models, music and sound'], ['b', 'Claude'], ['h', '3D model makers'], ...(makers.length ? makers.map((m) => ['b', `${m.who}: ${m.maker}`]) : [['s', 'Stand-in models by Claude. Real models coming soon!']]),
  ['h', 'Made with'], ['s', 'three.js'], ['s', 'This is a free fan game. It is not official, and it is not made or approved by Scott Cawthon or Steel Wool Studios.'], ['h', 'Thank you for playing!'], ['b', 'Have a Faz-terrific day!']]
export const ENDINGS = {
  usual: ['ENDING 1', 'BUSINESS AS USUAL', ['You send your report through the official system.', 'Fazbear Entertainment thanks you for your work. The restaurant stays open.', 'EMPLOYEE REPORT RECEIVED.\nSTATUS: RESOLVED.', 'Far below, a monitor switches itself on.', 'RECLAIM INITIATIVE: ACTIVE.']],
  whistle: ['ENDING 2', 'THE WHISTLEBLOWER', ['You send every document and recording to people outside the company.', 'Phones ring. Reporters arrive. Pizza Land closes for an investigation.', 'Nine animatronics stand together on the Show Stage, switched off.', 'Every child goes home safe. A burnt paper lantern lies by the front doors.', 'Its light is out for good.']],
  perfect: ['ENDING 3', 'THE PERFECT EMPLOYEE', ['You did every task. You asked no questions.', 'Your supervisor shakes your hand and gives you a very shiny award.', 'EMPLOYEE SUITABILITY: EXCELLENT.', 'RECOMMENDED FOR ADVANCED SECURITY PROGRAMME.', 'A visor lowers over your eyes.\nSHOCKSUIT IDENTIFICATION: WELCOME, OLIVER.']],
  last: ['ENDING 4', 'THE LAST PERFORMANCE', ['You know why they remember. So you make sure nobody can wipe it away.', 'You copy every memory and every personality to a safe place.', 'The restaurant closes. Nobody is taken apart. They are kept together, as a crew.', 'Every child is safe. You walk out into the sunshine.', 'You look back. Nine animatronics are waving.']],
  secret: ['SECRET ENDING', 'RECLAIMED', ['You open the complete archive. There is one folder left.', 'SCORCHTRAP.', 'UNIT STATUS: UNCONFIRMED.\nLOCATION: UNKNOWN.', 'The monitor goes black.', 'SOME THINGS NEVER STAY DECOMMISSIONED.']],
}
