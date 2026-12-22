// Words and data from the DAY SHIFT game bible by Sebastian Bowles.
export const DAYS = [null,
  { n: 'Monday', t: 'CHAPTER 1: FIRST DAY' }, { n: 'Tuesday', t: 'CHAPTER 2: THE REFURBISHMENT' }, { n: 'Wednesday', t: 'CHAPTER 3: THE IDENTIFICATION ERROR' }, { n: 'Thursday', t: 'CHAPTER 4: THE ARCHIVE' }, { n: 'Friday', t: 'CHAPTER 5: CLOSING TIME' }]
export const SIG = {
  freddy: ['Well, hello there!', 'Ladies and gentlemen, welcome!', "Bonnie, that's not how we rehearsed it.", 'I believe something is wrong.'],
  bonnie: ['Hey, Oliver!', "Freddy, you're doing it wrong!", 'That was intentional.', "I've got a brilliant idea!"],
  chica: ["LET'S EAT!", 'Oliver! Have you tried the pizza?', 'Mr. Cupcake! Behave!', 'I think something smells delicious!'],
  foxy: ["Arrr, what's all this then?", 'A pirate never abandons his crew!', "Polly! Stop interruptin' me story!", "That weren't part of the performance!"],
  polly: ['Well, look who it is!', "Foxy, you're embarrassing yourself.", 'Bombi agrees with me.', 'I heard something interesting…'],
  marionette: ['Hello, Oliver.', 'Some things are better remembered.', 'The music is stopping.', 'You should look again.'],
  bb: ['Hi!', 'Hey! Hey! Hey!', 'Where are we going?', 'You found me!', "I wasn't doing anything!"],
  fredbear: ['Ah! A distinguished guest!', 'A gentleman is never late.', 'Springbonnie, please behave yourself.', 'I believe we have an audience.'],
  springbonnie: ['Oh, come on!', 'Fredbear, lighten up!', "I've got a better joke!", "Don't tell him I said that."],
}
export const TALK = { // one special line per day
  freddy: ["Well, hello there! You must be Oliver. If Bonnie asks to borrow your tablet, the answer is no.", "I looked for the old stage door this morning. Then I remembered… this building doesn't have one.", "The alarm keeps saying there's a stranger. I counted everyone. Twice. I believe something is wrong.", "I know a song nobody taught me, Oliver. It ends with everybody going home.", "Whatever you find down there, thank you for looking. Most people never look."],
  bonnie: ["Hey, Oliver! Maintenance guy! Can you make my guitar louder? No? …Quieter? Definitely no.", "I woke up knowing a tune. It's great. It's also not mine. Weird, right?", "Want to hear my alarm remix? Beep, beep, beep, BONNIE SOLO!", "My guitar plays an old melody when I walk past the back corridor. That was NOT intentional.", "If this is our last gig, I'm playing it LOUD."],
  chica: ["Oliver! Have you tried the pizza? You can't guard anything on an empty tummy!", "Mr. Cupcake was on the kitchen shelf this morning. He can't climb. He CAN'T climb, Oliver.", "I keep setting a plate for someone. I don't know who. It just feels rude not to.", "It smells like smoke under the floor. Old smoke. Not pizza smoke.", "Eat something before you go down there. Promise me. LET'S EAT!"],
  foxy: ["Arrr. Another one givin' orders, are ye? Ye look like ye might listen, though. Might.", "I set a course for me ship and ended up starin' at a wall. That weren't part of the performance!", "A stranger aboard, says the alarm. But I know every footstep on this deck.", "There be a hold beneath this ship, lad. And somethin' in the hold.", "A pirate never abandons his crew! And yer crew now, Oliver."],
  polly: ["Well, look who it is! The new one. They always start on a Monday.", "I heard something interesting… 'Throw nothing away.' I don't know who said it. I just know HOW they said it.", "'He is not on the list.' That's what the voice said. Bombi agrees with me.", "'Do not open the last folder.' Squawk! …I have never said squawk in my life.", "I repeated everything I ever heard last night. One voice was missing. The burnt one."],
  marionette: ["Hello, Oliver. You came back. …Forgive me. You have never been here before.", "The box plays what it is told. Mostly.", "It is looking for a face it lost. Do not let it think the face is yours.", "There is a photograph. You saw it. You should look again.", "Some things are better remembered. Some would rather you didn't."],
  bb: ["Hi! Are you my new best friend? You ARE! Where are we going?", "I wasn't doing anything! That fuse was ALREADY like that!", "The big blue suit scanned me and said ERROR. I said ERROR back! Hahaha!", "I played hide and seek with somebody downstairs. He's really good. He never says 'found you'.", "Is everybody leaving? Can I have the last balloon?"],
  fredbear: ["Ah! A distinguished guest! Do sit down. Not there. That seat is reserved. It has been reserved for years.", "I told a joke today that nobody wrote. The audience in my memory laughed enormously.", "A gentleman introduces himself. This 'unauthorised individual' has not. Most improper.", "Springbonnie and I once had an understudy, I think. One simply does not speak of it.", "The final show is upon us. Stand up straight, dear boy. Chin up."],
  springbonnie: ["Oh, come on! A security guard at breakfast time? Who's stealing the cereal?", "Fredbear, lighten up! …Oliver, quick, is that joke older than me? Don't tell him I said that.", "No, Oliver, I don't know who it is either. …What? You didn't say that out loud? Huh.", "There's another rabbit. There's ALWAYS been another rabbit. Ha ha! …That wasn't a joke.", "I've got a better joke! Knock knock. …No? Good. Never answer, down there."],
}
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
  [['Supervisor', 'Bonnie, Chica and Foxy need FazCare today. Totally normal. Do not write "again".'], ['Kitchen', 'Who keeps moving Mr. Cupcake?? He was in the FRIDGE.']],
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
  whistle: ['ENDING 2', 'THE WHISTLEBLOWER', ['You send every document and recording to people outside the company.', 'Phones ring. Reporters arrive. Pizza Land closes for an investigation.', 'Nine animatronics stand together on the Show Stage, switched off.', 'A small screen lights up.', 'FREDDY FAZBEAR:\n"Well… I suppose that\'s show business."']],
  perfect: ['ENDING 3', 'THE PERFECT EMPLOYEE', ['You did every task. You asked no questions.', 'Your supervisor shakes your hand and gives you a very shiny award.', 'EMPLOYEE SUITABILITY: EXCELLENT.', 'RECOMMENDED FOR ADVANCED SECURITY PROGRAMME.', 'A visor lowers over your eyes.\nSHOCKSUIT IDENTIFICATION: WELCOME, OLIVER.']],
  last: ['ENDING 4', 'THE LAST PERFORMANCE', ['You know why they remember. So you make sure nobody can wipe it away.', 'You copy every memory and every personality to a safe place.', 'The restaurant closes. Nobody is taken apart. They are kept together, as a crew.', 'You walk out into the sunshine. The intercom crackles.', 'FREDDY:\n"Thanks for everything, Oliver."']],
  secret: ['SECRET ENDING', 'RECLAIMED', ['You open the complete archive. There is one folder left.', 'SCORCHTRAP.', 'UNIT STATUS: UNCONFIRMED.\nLOCATION: UNKNOWN.', 'The monitor goes black.', 'SOME THINGS NEVER STAY DECOMMISSIONED.']],
}
