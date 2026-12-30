# Helping with the map

## Start

You need Python 3 or anything else that serves a folder. There is nothing to install or build.

    python3 -m http.server 8765

Open http://localhost:8765, change a file, reload.

For the tests you need Node 22 or newer and Chrome:

    node tests/check.mjs        # seconds, no browser. Also runs by itself on every pull request
    node tests/run.mjs          # opens the map in a hidden Chrome and walks, talks, drives and swims
    node tests/run.mjs pool     # only one of them

If Chrome is not found, set `CHROME` to its path.

## Where to begin

[docs/known-differences.md](docs/known-differences.md) lists places that differ from the real campus. Under (i) in the map, "Mark them on the map" shows spots nobody could find a picture of. If you know what is there, that is the most useful help of all.

## Rules

1. **Do not invent interiors.** Build what a photo, a video, a plan or your own visit shows, and name the source in the pull request. Leave the rest shut and mark it with `F.unsure('what is not known', u, v, y)`.
2. **Do not add other people's photos, video frames or Street View pictures.** Look at them, then build from scratch.
3. **Real people:** only facts from official pages, with the link in `data/profs.json`. No invented quotes or opinions, no likeness, and nobody can punch them. If someone asks to be taken out, take them out.
4. **Children** can never be hit.
5. **Speech is insti Hindi with an English meaning,** written `'Hindi || English'`. No slurs or put-downs. `python3 tests/hindi.py js/places` lists lines that lack the Hindi.
6. **Keep it fast.** It has to run on a phone.

## Changing a building

Each file in `js/places/` holds one group of buildings; `js/kit.js` has walls, stairs, railings and signs. Positions are metres: x east, z south, y up.

- Walk every way you changed in both directions, in first and third person.
- Keep a solid under about 8 m wide, or feet can slip through it. Cut longer ones into pieces.
- Then save the daylight again with `node tools/bake.mjs`, and commit `data/light.json` together with `js/core.js`.
- If you change another file in `data/` or `tex/`, put its new size in `FILES` in `js/core.js`. The check tells you the number.

## Pull requests

Fork, make a branch, open a pull request against `main`. For something big, open an issue first so that nobody builds it twice. [@vineetgala](https://github.com/vineetgala) reviews and merges. A merge goes live within minutes, so it may take a few days.

One place or one topic each. Add a before and after picture, and the source. The code is formatted with Prettier (settings in `.prettierrc`): `npx prettier --write js index.html tests tools`.

## Your name in the map

The menu has a Timeline. Add yourself in the same pull request, in `data/timeline.json`:

- `people`: `{ "name": "any name you like", "github": "your-name", "made": ["Hostel 5"] }`. Leave `github` out for no link. `"linkedin": "your-name"` is optional.
- `updates`, at the top: the date, a title, `by` with your GitHub name, and one line for each thing a visitor would notice.

By contributing you agree that your code is under the MIT licence, and changes to map data are under the ODbL.
