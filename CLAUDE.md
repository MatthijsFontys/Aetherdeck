During december 23 and december 24 we are building a 2D roguelite deckbuilder in the browser

- The game will be hosted on Github Pages, but lets start by just using localhost
- Sound: **ZzFX** for effects and/or **open-source** audio
- We are using Phaser (battlefield), React 19 (HUD), Typescript and Vite
- For GUI assets look at 
  + **Kenney.nl** UI packs (CC0: free to use, no credit needed)
  + **game-icons.net** for intent, status and relic icons
  + **Google Fonts** or other open source ones for a display font and a body font

For the art style lets go MapleStory ish, but with less detail so the characters are easier to read.
The art style of slay the spire is way too dark and depressing that is not what we're going for.
Lets create SVG's for the characters and enemies. And use phasers tween for animating. 
And also svg's for the card art. Once the game is more polished I will get a midjourney subscription so we can actually make some good card art.

Some major design decisions that differ from other games in this genre.
- Health does restore between batles
  + Why? Because this allows the player to make a deck where they can overpower their enemy without beign forced into a slow build where they always have enough block to deal with opponent damage
- We just have one class: Mage
  + Why? Because most of those games start you out with a tank class that is boring to play. Lets just get the player started with a fun class from the start
    and because we only have 2 days lets just make the one class we make fun.
- The player gets to choose masteries before the run as a tree, like in league of legends that impacts the run
  + Why? Most of those games are too rng based, you might want to be going for a particular build, but never encounter those cards during a run. 
  I want a players skill and vision for his deck to be way more important than the RNG of the run.