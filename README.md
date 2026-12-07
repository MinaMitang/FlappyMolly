# Flappy Molly

Flappy Molly is a browser game where you guide a molly fish through gaps between Netss. Each pair you pass earns one point. The round ends if you hit a Nets or reach the bottom of the screen.

## Run the game

Clone the repository or download and extract the ZIP. Open `index.html` in your browser. Keep `images/`, `fonts/`, `style.css`, and `MollyGame.js` alongside it so the game can load its artwork, lettering, and controls.

## How to play

| Action | Control |
| --- | --- |
| Start or swim up | Press **Space**, **W**, or **Up Arrow**, or click or tap the play area. The fish sinks between inputs. |
| Choose a fish | Before your first swim or after game over, open **Menu**, pick one of the nine molly strains, then select **Use this fish**. |
| Play again | Select **Restart Game** after a loss, then use a swim control to start the next round. |

The game saves your high score and chosen fish strain in this browser when storage is available. All nine strains share the same high score.

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Game page, canvas, and menu controls |
| `style.css` | Layout and menu styling |
| `MollyGame.js` | Canvas 2D drawing, fish movement, Nets collisions, scoring, and fish selection |
| `images/` | Fish sprites, Netss, scrolling background, and floor artwork |
