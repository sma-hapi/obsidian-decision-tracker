# Obsidian Decision Tracker

Track tagged decisions across your Obsidian vault in a dedicated sidebar.

This plugin is a fork-inspired rewrite of the excellent `delashum/obsidian-checklist-plugin`, adapted for decision tracking instead of markdown checkboxes.

## What it does

- Finds tagged decision entries across notes
- Supports multiple configured tags (for example `decision`, `decided`, `beslut`)
- Shows results in a sidebar view
- Lets you search decisions by text
- Groups decisions by page or tag
- Opens the source note when you click an entry

## How decisions are detected

When a configured tag appears in a note, the plugin extracts either:

- the surrounding bullet/list item block, or
- the surrounding blank-line paragraph

This makes it useful for meeting notes, standups, daily notes, and freeform pages.

## Default tag

By default the plugin looks for `#decision`.

## Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## License

MIT. Forked/adapted from ideas and structure in `delashum/obsidian-checklist-plugin`.
