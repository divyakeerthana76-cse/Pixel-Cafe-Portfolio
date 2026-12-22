# Divya Keerthana Senthilkumar — Portfolio

A one-page portfolio built with plain HTML, CSS, and vanilla JavaScript. It has no build step, framework, backend, or external image dependency.

The hero places the café scene behind a readable introduction as one full-width composition. Bright café colors, warm wood, and subtle tech details carry through the sections, with slowly shifting ambient light.

The first visit in a browser session includes a short, skippable animated café intro. Use **Replay café intro** in the footer to play it again. The intro is skipped for visitors who prefer reduced motion.

The header's **Day café / Night café** control changes the hero atmosphere. The small tiger mascot shares rotating messages when clicked, and the café coffee cup triggers a brief toast and steam burst. The café sign and project displays are interactive, and each project has a collectible café star. After the intro, the café scene adds holographic café and dashboard details, binary-lit monitors, server lights, a pixel robot barista, arcade previews, and a signal antenna. At the final contact section, visitors can choose a technology-themed coffee, watch the animated brewing sequence, and replay it; contact is available at `mailto:divyakeerthana76@gmail.com`. Ambient room lighting, rainy windows, passing pixel cars, drifting dust, and the custom pixel cursor respect reduced-motion preferences; the cursor is enabled only for desktop-style pointers.

## Run locally

Open `index.html` in a browser. To use a local static server instead, run this from the `MyPortfolio` folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## GitHub Pages

Publish the contents of `MyPortfolio` as the site source in the repository's GitHub Pages settings. The site uses relative paths and can also be hosted from a project subdirectory.

## Customize

- Update page content and links in `index.html`.
- Adjust colors, layout, and responsive styles in `style.css`.
- Change navigation, section reveal, and active-section behavior in `script.js`.
- `assets/images/` is available for future local image assets; the café illustration is currently made with CSS.

The design uses system fonts, so no remote assets or font downloads are required.
