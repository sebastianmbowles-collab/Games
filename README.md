# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## ANTE UP: HOUSE RULES

`AnteUp.html` is a first-person psychological horror game, all in one file. Open it in a desktop browser (headphones recommended).
Five acts against the Dealer (Blind Man's Bluff, the Carved Labyrinth, the Soul Scale, the Chess of Glass and Russian Roulette Backgammon), timed intermissions to explore the cellar, and four endings.
Source lives in `src/ante-up/`; rebuild the file with `npm run build:au`.

## RUN LITTLE BUNNY!

`RunLittleBunny.html` is a hand-drawn side-scrolling adventure, all in one file. Open it in any browser (keyboard, touch joystick or game controller).
Little Bunny forages across Bunwood to feed his family of 7 siblings before winter:

| Area | Danger | Minigame |
|---|---|---|
| Carrot Meadows | Fox | Carrot Picking |
| Mushroom Valley | Fox, Wildcat | Mushroom Match |
| Whispering Woods | Owl, Wildcat, Wolf | Berry Sorting |
| Thorny Thicket | Owl, Wolf (twice) | Butterfly Catcher |
| Bunny Burrows (home) | none | Bunny's Garden, Burrow Cleaning |

Pick an area on the map, run to the hollow log, and hide from predators along the way. If one catches him, his siblings pull him down a secret tunnel, but the food from that trip is lost. Minigame food goes straight to the pantry. Finishing the Thorny Thicket shows the ending. Progress is saved in the browser.

## EGGSHELL: BOMBING

`EggshellBombing.html` is an 8-bit war game about eggs, all in one file. Open it in any browser (keyboard, or touch buttons on a tablet or phone held sideways).
Private Shelly, a white egg, fights in Egg War III to win back the Golden Egg from the Rotten Egg, and grows older and gets promoted chapter by chapter:

| Chapter | Mode | View |
|---|---|---|
| 1. The Raid | Running: escape the bomber to the bunker | Third person |
| 2. The Egg Factory | Building: put parts together before time runs out | Third person |
| 3. Hold the Line | Survival: build a shelter, then repair it under fire | Third person |
| 4. Wings of Shell | Bombing: bombs land 2 seconds late; don't hit prisoners | Bird's eye |
| 5. Iron Shell | Tanking: bases, the Stinker, then the Golden Egg | Third person |

Supplies built in the factory carry into the other modes. Voice lines are listed in `EggshellVoiceScript.md`; recordings go in a `voices/` folder.
Source lives in `src/eggshell/`; rebuild the file with `sh src/eggshell/build.sh`.

## POCKET MONEY

`PocketMoney.html` is a chores game, all in one file. Open it in any browser (arrow keys on a computer, or tap and swipe on an iPad).
Marcus (a kid version of the designer's dad, in a black hoodie) does jobs for the 8 neighbors on his street to save $500 for a BS6 console. Design notes are in `PocketMoneyDesign.md`.

- **Mowing**: a sliding puzzle. The green riding mower slides until it hits a rock, tree, bush or gnome. Mow every square; fewer moves = more stars = more pay. Undo, Restart and Hint (a hint means 2 stars at most). Golden gnomes are worth $20.
- **Odd jobs**: each neighbor also offers one of four other chores, which take turns:
  - **Rake leaves**: walk over leaves to pick them up, drop them at the edge of the pile (walking into it scatters it), watch for wind, then jump in. Bigger pile = bigger bonus.
  - **Wash the car**: rub the mud off a car, van, truck, sports car or boat before the neighbor comes back. The timer gets shorter each time; rain helps.
  - **Walk the dog**: a runner. Jump over trash cans, skateboards, cats and puddles.
  - **Clean the room**: pack falling toys, clothes and books into the closet. Full rows fold away; overfill it and the door bursts open.
- **Street**: Luna the dog and Marcus's little sister (with her bubble toy mower) follow him. Mom pays for the practice lawn, Dad grills free burgers, the ice cream truck sells treats, and the Corner Store sells hats, outfits, toys, pranks, mower paint, a jar lock and the BS6.
- **Marcus's room** (ask Mom): a poster wall (BS6 and LeBron Wasoski), toy and trophy shelves, and the **Lawn Maker** on his desk to build, save (3 slots) and test your own lawns.
- **Neighbors** give gifts at 2 and 4 hearts: cookies, an old toy, or mower parts.
- **Big Bro** sometimes hides a toy (in a bush, a leaf pile, on a roof, or under Marcus's bed) or sneaks an extra gnome onto a lawn. He also sneaks up to steal coins: tap him (or press X) to prank him with the water blaster, silly string, tomato sauce bomb or slime blaster.
- **Secret game**: buy the BS6 to play Mower in Space and fight the Mega Grass Planet.
- Rain button, trophies, and auto-save in the browser.
