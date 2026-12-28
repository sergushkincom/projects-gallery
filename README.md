# Projects gallery

Live: https://projects.sergushkin.dev

A single page of Denys Sergushkin’s live prototypes. The topics are the same groups as on the [profile README](https://github.com/sergushkincom/sergushkincom#by-topic). Pick one or more, or search by name, description, or topic. The address bar keeps the choice. Press `/` to jump to search. On a mouse or keyboard, hovering or focusing a card crossfades the still into a short looping demo. Touch screens and reduced motion keep the still.

![The gallery, with the topic filters and the first prototypes](docs/media/gallery.png)

![Topic filters, as the cards rearrange](docs/media/filters.gif)

## Add a project

1. Open the live URL and confirm it returns 200. If it does not, leave it out.
2. Put a 1280×640 image at `public/cards/card-<repo>.jpg`.
3. Add one entry to `data/projects.ts`: name, one-line description, topics, live URL, repo URL, image, and image alt. If a short demo clip already exists, compress it to a muted looping MP4 at `public/previews/preview-<slug>.mp4` and set `preview`. If there is no usable demo, leave the card as a still.
4. If you add a new topic id, add a matching line in `app/globals.css` under the `html[data-topics]` rules.
5. Open a pull request. CI typechecks, lints, and builds.

Do not add healthcare-ui.
