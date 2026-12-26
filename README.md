# MystiLibrary

**A 3D story website set in a library that opens only at night.**

![A tour of MystiLibrary](docs/tour.gif)

Scroll, and a hardcover opens. Pick a rainy or a moonlit night and the whole site changes with it. Walk up to the library, go in, take real books off the shelves, and leave with a golden library card in your name.

[Watch the full tour (MP4)](docs/mystilibrary-tour.mp4)

## What is inside

- **Two nights.** Rain or moonlight, chosen by the visitor. It changes the sky, the light and the ending.
- **A 3D library, outside and in.** Lit windows, doors that open as you scroll, and a hall you can look around by dragging.
- **168 real books on 8 shelves.** Bengali and English literature, history, science, children's books, religion and philosophy, world literature and law. Take one out, turn it around, read its details and two pages of introduction.
- **A book with your name.** A blank book asks for your dream and writes your name on its cover.
- **A slip of paper.** "Take it with me" gathers up to 12 books on the reading table.
- **A golden library card.** Name, night, date and chosen books, saved as a picture.
- **Two languages.** Everything is in Bangla or everything is in English.
- **No build step.** Plain HTML, CSS and JavaScript with three.js. It also runs by double-clicking `index.html`.

## Screenshots

| | |
|---|---|
| ![The opening book](docs/screenshots/01-opening.jpg) The opening | ![Choosing the night](docs/screenshots/02-choose-the-night.jpg) Rain or moonlight |
| ![The library in the rain](docs/screenshots/03-library-rain.jpg) A rainy night | ![The library in the moonlight](docs/screenshots/04-library-moon.jpg) A moonlit night |
| ![The hall](docs/screenshots/05-hall.jpg) The hall | ![A bookcase](docs/screenshots/06-bookcase.jpg) A bookcase |
| ![A book in hand](docs/screenshots/07-book.jpg) A book in hand | ![The reading table](docs/screenshots/08-table.jpg) The table by the way out |
| ![The golden library card](docs/screenshots/09-library-card.jpg) The library card | ![The last scene](docs/screenshots/10-ending.jpg) The last scene |

On a phone:

<p>
  <img src="docs/screenshots/11-phone-library.jpg" width="230" alt="The library on a phone">
  <img src="docs/screenshots/12-phone-hall.jpg" width="230" alt="The hall on a phone">
  <img src="docs/screenshots/13-phone-book.jpg" width="230" alt="A book on a phone">
</p>

## Run it

**With VS Code:** open this folder, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

**With Node.js:** run `npm start` in this folder and open the address it prints.

**Without anything:** double-click `index.html`.

A browser with WebGL 2 shows the 3D scenes. Without it the story and the books still appear as text and pictures.

## Where things are

| Path | What it does |
|---|---|
| `index.html` | Page structure |
| `css/` | Colours, type and layout, including phones |
| `js/story.js` | All story text, in both languages |
| `js/front*.js`, `js/door3d.js` | The opening, the choice of night, the book wheel and the library outside |
| `js/hall.js`, `js/scene.js`, `js/browse.js` | The hall, its timing and light, and taking books out |
| `js/phone.js` | Lighter loading and an even picture rate on phones; does nothing on computers |
| `js/leaving.js` | The slip, the exit card and the golden library card |
| `js/books.js` | Book details in both languages |
| `js/offline/` | Copies of the pictures for opening the page by double-click |
| `images/` | Textures and book covers |
| `docs/` | Screenshots and video for this page |


## Not finished yet

- **Order** and **Borrow** are shown but do nothing yet. They need a database.
- The visitor's name, chosen books and answers stay in their own browser. Nothing is sent anywhere.
- The About and Contact sections still hold placeholder text.

## License

The source code is under the [MIT License](LICENSE). **That does not cover the book covers, the logo, the pictures or quoted book text.** The covers belong to their publishers and are here only to identify the books. See [NOTICE.md](NOTICE.md) before you reuse anything.
