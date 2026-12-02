# Movie Tracker

A friendly movie collection website built with HTML, CSS, and JavaScript. It lets a user add movies, search and filter the collection, mark movies as watched, save favorites, view movie details, and remove movies.

## 1. How to run the project

1. Download or clone this project.
2. Keep the folders in the same structure shown below.
3. Open `index.html` in a browser, or open the folder in VS Code and use Live Server.
4. No API key, server, or database is required for this version.

## 2. Project folder structure

```text
movie_tracker/
│
├── index.html              # Page structure and forms/dialogs
├── README.md               # Project plan and documentation
├── css/
│   └── style.css           # Layout, colors, responsive design, themes
└── js/
    └── script.js           # Movie data and interactive functionality
```

## 3. Project plan

### Main actions (verbs)

| Verb / action | What it does | Main function or element |
|---|---|---|
| Display | Shows movie cards on the page | `displayCards()` |
| Count | Counts total, watched, and favorite movies | `displayStats()` |
| Add | Creates a movie and saves it in the array | `addNewMovie()` |
| Submit | Reads and validates the Add Movie form | `addMovieForm` submit event |
| Search | Finds movies by title | `searchMovies()` |
| Filter | Selects all, watched, to-watch, or favorite movies | `filterMovies()` |
| Toggle | Changes a movie's watched status | `toggleWatch()` |
| Favorite | Adds or removes a movie from favorites | `toggleFavorite()` |
| Remove | Deletes a movie from the array | `removeMovie()` |
| Navigate | Changes the visible page | `showView()` |
| Update | Refreshes all movie grids and statistics | `updateMoviePages()` |
| Show details | Opens the selected movie's information | `showMovieDetails()` |
| Show message | Opens a message dialog | `showMessage()` |
| Change theme | Switches between light and dark themes | Theme button click event |

### Data types and variables

| Variable / property | Data type | Purpose |
|---|---|---|
| `movies` | Array of objects | Stores the movie collection |
| `nextId` | Number | Gives each new movie a different ID |
| `currentFilter` | String | Stores the selected Explore filter |
| `searchTitle` | String | Stores the title text used for searching |
| `movieToRemove` | Number or `null` | Stores the ID of the movie awaiting confirmation |
| `id` | Number | Unique movie identifier |
| `title` | String | Movie title |
| `genre` | String | Movie genre |
| `year` | Number | Release year |
| `rating` | Number | User rating from 1 to 10 |
| `picture` | String | Poster image URL |
| `plot` | String | Short movie description |
| `isWatched` | Boolean | `true` if watched, otherwise `false` |
| `isFavorite` | Boolean | `true` if saved as a favorite, otherwise `false` |
| `watched`, `fav`, `total` | Number | Values used for dashboard statistics |
| `filteredMovies`, `moviesWeFound` | Array | Temporary arrays of matching movie objects |
| `movieCards`, `movieCard` | String | HTML strings created for movie cards |

### Movie object structure

Every movie is stored as an object inside the `movies` array:

```javascript
{
  id: 1,
  title: "Inception",
  genre: "Sci-Fi",
  year: 2010,
  rating: 9,
  picture: "poster-image-url",
  plot: "A short description of the movie.",
  isWatched: false,
  isFavorite: true
}
```

## 4. JavaScript functions

| Function | Parameters | Explanation |
|---|---|---|
| `displayCards(movieList, placeId)` | An array of movies and a grid element ID | Loops through the array, creates a movie card for each movie, and inserts the cards into the selected grid. |
| `displayStats(movies)` | Movie array | Counts watched movies, favorites, and total movies, then updates the dashboard numbers. |
| `showMessage(messageText)` | Message string | Places the message in the message dialog and opens it. |
| `showView(viewId)` | Page section ID | Hides the other page sections, shows the selected section, and updates the active navigation link. |
| `addNewMovie(title, genre, year, rating, picture, plot, isWatched, isFavorite)` | Movie information | Creates a new movie object, gives it a new ID, and pushes it into the `movies` array. |
| `showMovieDetails(targetId)` | Movie ID | Finds a movie and displays its poster, title, genre, year, rating, and plot in a dialog. |
| `toggleWatch(targetId)` | Movie ID | Changes `isWatched` from `true` to `false` or from `false` to `true`. |
| `toggleFavorite(targetId)` | Movie ID | Changes the movie's favorite status. |
| `removeMovie(targetId)` | Movie ID | Finds the movie, removes it from the array with `splice()`, and refreshes the page. |
| `searchMovies(movies, searchTitle)` | Movie array and search text | Checks movie titles and returns the movies whose titles contain the search text. |
| `filterMovies(movies, filterType)` | Movie array and filter name | Returns movies matching `all`, `to-watch`, `watched`, or `favorites`. |
| `updateMoviePages()` | No parameters | Updates the dashboard, My List, Favorites, Explore grids, and statistics. |

## 5. Frontend structure

The frontend is the part of the application that runs in the user's browser.

- **HTML (`index.html`):** creates the sidebar navigation, dashboard, movie grids, Add Movie form, Explore search, and dialog elements.
- **CSS (`css/style.css`):** controls the page layout, movie cards, colors, buttons, dialogs, responsive layout, and light/dark themes.
- **JavaScript (`js/script.js`):** handles movie data, form submission, search, filters, click events, navigation, dialogs, and updates to the HTML page.

## 6. Backend and data storage

This version does **not** have a backend. It has no server, database, login system, or API connection. JavaScript stores the movie objects in the `movies` array while the page is running. If the browser page is refreshed, movies added during that session return to the original starter data. A future version could use `localStorage` or a real backend and database to save data permanently.

## 7. Forms, dialogs, and events

- The **Add Movie form** collects the title, genre, year, rating, watch status, poster URL, optional plot, and favorite checkbox.
- Form validation messages appear below the form; browser `alert()` is not used.
- The **movie details dialog** opens when a user clicks a movie card (not one of its buttons).
- The **remove confirmation dialog** asks before a movie is deleted.
- The **message dialog** displays successful action messages.
- `addEventListener()` connects buttons, forms, navigation links, filters, and search fields to JavaScript functions.

## 8. Important HTML IDs

| ID | Purpose |
|---|---|
| `dashboard` | Dashboard page |
| `my-list` | My List page |
| `favorites` | Favorites page |
| `add-movie` | Add Movie page |
| `explore` | Explore page |
| `list-grid` | Dashboard movie cards |
| `my-list-grid` | My List movie cards |
| `favorites-grid` | Favorite movie cards |
| `explore-grid` | Filtered and searched movie cards |
| `add-movie-form` | Add Movie form |
| `details-dialog` | Movie details dialog |
| `remove-dialog` | Remove confirmation dialog |
| `message-dialog` | General message dialog |

## 9. Current limitations and future improvements

- Movie data is starter data and manually entered data; there is no movie API yet.
- New movies are not saved permanently after refreshing the page.
- The next development step could be adding `localStorage`, then learning how to connect a movie API or backend.
