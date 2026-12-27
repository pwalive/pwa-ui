# Contributing

Thank you. The most useful help is a report from a real device: which phone and browser, what you saw, what you expected. A picture helps, above all for the install steps on iPhone, Mac and Firefox.

## Change a part

1. Edit the files in `src/`. The files in `dist/`, `registry.json`, `llms.txt` and the table in the README are generated: do not edit them.
2. Run `npm install`, `npm run build` and `npm test`. You need Node 22 and Chrome or Edge.
3. Look at it with `npm run demo`, light and dark, at the width of a phone, and in a long language such as German.

## What makes a good part

- It solves something that only web apps have. For normal buttons and forms there are good libraries.
- It does nothing until it is useful, and is not there when it cannot work.
- No dependencies, no inline styles or scripts, no text put together as HTML without `esc()`.
- An attribute never has the name of a property of the element, else React and Vue cannot set it.
- Short words. Each text exists in all 11 languages.

## Translations

Corrections from native speakers are very welcome: `src/lang/`. Keep it short and use the words that phones and browsers use in that language.

For a new part, please open an issue first.
