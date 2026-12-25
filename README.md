# Movie Tracker

A beginner-friendly movie application built with HTML, CSS, and JavaScript. It connects to **The Movie Database (TMDB) API** to display popular movies and search for movies by title. Users can add movies to a personal list, mark them as watched, save favorites, view details, and remove movies.

## 1. How to run the project

1. Download or clone this project.
2. Open the project folder in VS Code.
3. Open `js/script.js` and make sure the `API_KEY` value is your TMDB API v3 key.
4. Run `index.html` with VS Code Live Server, or another local web server.
5. Make sure you have an internet connection so the browser can request data from TMDB.

The API key is used in the browser for this learning project. A key placed in frontend JavaScript can be seen by visitors in the browser's source code and network requests. Do not use a frontend key as a private server secret. Restrict or rotate the key through your TMDB account if it is shared publicly.

## 2. Project folder structure

```text
movie_tracker_revision/
│
├── index.html              # Page structure, forms, movie grids, and dialogs
├── README.md               # Project plan and API documentation
├── css/
│   └── style.css           # Layout, colors, responsive design, and themes
└── js/
    └── script.js           # API requests, data transformation, and app features
```

## 3. TMDB API research

The project uses **TMDB API version 3**. Both endpoints return JSON data. In each response, the movie objects are inside the `results` array.

Official documentation:

- Getting started: https://developer.themoviedb.org/docs/getting-started
- Authentication: https://developer.themoviedb.org/docs/authentication-application
- Search and query for details: https://developer.themoviedb.org/docs/search-and-query-for-details
- Popular movies endpoint: https://developer.themoviedb.org/reference/movie-popular
- Search movies endpoint: https://developer.themoviedb.org/reference/search-movie

### 3.1 Popular Movies endpoint

**Endpoint URL**

```text
GET https://api.themoviedb.org/3/movie/popular
```

The application sends these query parameters:

```text
language=en-US
page=1
api_key=YOUR_TMDB_API_KEY
```

**Example response structure**

This is a shortened example showing the main properties used by the project:

```json
{
  "page": 1,
  "results": [
    {
      "id": 123,
      "title": "Example Movie",
      "overview": "A short movie description.",
      "release_date": "2024-05-10",
      "genre_ids": [28, 12],
      "poster_path": "/example-poster.jpg",
      "vote_average": 7.8
    }
  ],
  "total_pages": 100,
  "total_results": 2000
}
```

The real API returns more properties. This application uses `results` and the movie properties shown above.

### 3.2 Search Movies endpoint

**Endpoint URL**

```text
GET https://api.themoviedb.org/3/search/movie
```

The application sends these query parameters:

```text
query=YOUR_SEARCH_QUERY
include_adult=false
language=en-US
page=1
api_key=YOUR_TMDB_API_KEY
```

For example, searching for `Batman` sends a request like this:

```text
https://api.themoviedb.org/3/search/movie?query=Batman&include_adult=false&language=en-US&page=1&api_key=YOUR_TMDB_API_KEY
```

**Example response structure**

```json
{
  "page": 1,
  "results": [
    {
      "id": 456,
      "title": "Example Batman Movie",
      "overview": "A short movie description.",
      "release_date": "2022-03-04",
      "genre_ids": [28, 80],
      "poster_path": "/example-batman-poster.jpg",
      "vote_average": 8.1
    }
  ],
  "total_pages": 1,
  "total_results": 1
}
```

The search endpoint also returns a `results` array, so it can use the same data-cleaning function and the same `displayCards()` function as the popular endpoint.

## 4. Movie object structure used by this application

The application converts TMDB movie objects into one consistent structure:

```javascript
{
  id: "tmdb-123",
  tmdbId: 123,
  title: "Example Movie",
  genre: "Action, Adventure",
  year: 2024,
  rating: 7.8,
  picture: "https://image.tmdb.org/t/p/w500/example-poster.jpg",
  plot: "A short movie description.",
  isWatched: false,
  isFavorite: false,
  isInCollection: false
}
```

The `id` is prefixed with `tmdb-` for movies received from TMDB. Movies created manually in the Add Movie form use a `local-` ID. This prevents local IDs from accidentally matching TMDB IDs.

`tmdbId` stores the original numeric TMDB ID. It is `null` for a movie added manually.

## 5. Data transformation plan

TMDB uses different property names and data types from the movie object used by this application. The `cleanMovieData()` function converts one API movie into the application's structure.

### Example transformation

```javascript
function cleanMovieData(apiMovie) {
  let movieGenres = [];

  for (let i = 0; i < apiMovie.genre_ids.length; i++) {
    const genreName = GENRE_MAP[apiMovie.genre_ids[i]];

    if (genreName !== undefined) {
      movieGenres.push(genreName);
    }
  }

  let movieYear = "Unknown";
  if (apiMovie.release_date !== "") {
    movieYear = Number(apiMovie.release_date.substring(0, 4));
  }

  let moviePicture = "";
  if (apiMovie.poster_path !== null) {
    moviePicture = IMAGE_BASE_URL + apiMovie.poster_path;
  }

  return {
    id: `tmdb-${apiMovie.id}`,
    tmdbId: apiMovie.id,
    title: apiMovie.title || "Untitled movie",
    genre: movieGenres.length > 0 ? movieGenres.join(", ") : "Unknown genre",
    year: movieYear,
    rating: Number(apiMovie.vote_average || 0),
    picture: moviePicture,
    plot: apiMovie.overview || "No description is available.",
    isWatched: false,
    isFavorite: false,
    isInCollection: false
  };
}
```

### Transformation explanation

| TMDB property | Application property | Transformation |
|---|---|---|
| `id` | `id` | Add the `tmdb-` prefix to make the ID unique from local movie IDs. |
| `id` | `tmdbId` | Keep the original numeric TMDB ID. |
| `title` | `title` | Use the movie title, or a fallback if it is missing. |
| `genre_ids` | `genre` | Convert each genre ID to a name using `GENRE_MAP`, then join the names. |
| `release_date` | `year` | Take the first four characters and convert them to a number. |
| `vote_average` | `rating` | Convert the API value to a number. |
| `poster_path` | `picture` | Add the TMDB image base URL to the poster path. |
| `overview` | `plot` | Use the movie overview, or a fallback message. |
| Not supplied by the API | `isWatched` | Start as `false`; the user can change it later. |
| Not supplied by the API | `isFavorite` | Start as `false`; the user can change it later. |
| Not supplied by the API | `isInCollection` | Start as `false`; it becomes `true` when the user adds the movie. |

`cleanMovieList()` runs `cleanMovieData()` for every item in the API's `results` array and returns a new array of clean movie objects.

## 6. How the API features work

### Popular movies on page load

1. `fetchPopularMovies()` calls the `/movie/popular` endpoint.
2. `requestTMDB()` adds the API key, sends the request with `fetch()`, checks `response.ok`, and parses the JSON response.
3. The application checks that `data.results` is an array.
4. `cleanMovieList(data.results)` converts the API objects into the application's movie objects.
5. The cleaned movies are passed to `displayCards()` and shown on the Dashboard and Explore page.

### Movie search

1. The user enters a movie title in the Explore search field and presses Search.
2. `searchMoviesFromAPI()` sends the text as the `query` parameter to `/search/movie`.
3. The response is checked and its `results` array is cleaned with `cleanMovieList()`.
4. The previous Explore results are replaced with the new search results.
5. Empty results and unsuccessful requests display a message instead of silently failing.

The top-bar quick search also submits a TMDB search when the user presses Enter.

## 7. HTML generation and display

`displayCards(movieList)` receives an array of clean movie objects and **only returns an HTML string**. It does not make API requests, transform API data, or update the page directly.

`showCards(gridId, movieList)` is responsible for inserting the returned HTML into a particular grid:

```javascript
function showCards(gridId, movieList) {
  const movieGrid = document.getElementById(gridId);

  if (movieGrid !== null) {
    movieGrid.innerHTML = displayCards(movieList);
  }
}
```

The same `displayCards()` function is used for popular movies, search results, and the user's saved collection.

## 8. Main JavaScript functions

| Function | Parameters | Explanation |
|---|---|---|
| `requestTMDB()` | Endpoint and query parameters | Sends a request, checks the response status, and returns JSON data. |
| `cleanMovieData()` | One API movie object | Converts one TMDB object to the application's movie structure. |
| `cleanMovieList()` | Array of API movie objects | Cleans every object and returns a new array. |
| `displayCards()` | Array of clean movie objects | Creates and returns movie-card HTML only. |
| `showCards()` | Grid ID and movie array | Inserts the HTML returned by `displayCards()` into the page. |
| `fetchPopularMovies()` | No parameters | Loads popular TMDB movies when the page opens. |
| `searchMoviesFromAPI()` | Search text | Searches TMDB and replaces the current Explore results. |
| `prepareMoviesForDisplay()` | Movie array | Shows saved watched/favorite status on popular and search cards. |
| `displayStats()` | Saved movie array | Counts saved, watched, and favorite movies. |
| `addMovieToCollection()` | Movie ID | Adds a popular or search result to the personal list. |
| `addNewMovie()` | Movie information | Creates a movie from the Add Movie form. |
| `toggleWatch()` | Movie ID | Changes the saved movie's watched status. |
| `toggleFavorite()` | Movie ID | Changes the saved movie's favorite status. |
| `removeMovie()` | Movie ID | Removes a movie from the personal list. |
| `filterMovies()` | Movie array and filter type | Filters saved movies by watched status or favorites. |
| `updateMoviePages()` | No parameters | Refreshes the movie grids and dashboard statistics. |
| `showMovieDetails()` | Movie ID | Opens the selected movie's information dialog. |
| `showView()` | Page section ID | Changes the visible page and active navigation link. |

## 9. Data types and variables

| Variable / property | Data type | Purpose |
|---|---|---|
| `movies` | Array of objects | Stores the user's own movie collection. |
| `popularMovies` | Array of objects | Stores popular movies received from TMDB. |
| `exploreResults` | Array of objects | Stores the latest popular or search results for Explore. |
| `API_KEY` | String | TMDB API v3 key. |
| `GENRE_MAP` | Object | Connects TMDB genre IDs with genre names. |
| `nextId` | Number | Creates unique IDs for manually added movies. |
| `currentFilter` | String | Stores the selected Explore filter. |
| `searchTitle` | String | Stores the latest search term. |
| `movieToRemove` | String or `null` | Stores the movie ID awaiting removal confirmation. |
| `isWatched` | Boolean | `true` when the user marks a saved movie as watched. |
| `isFavorite` | Boolean | `true` when the user saves a movie as a favorite. |
| `isInCollection` | Boolean | Indicates whether a movie is in the user's personal list. |

## 10. Personal collection filters

- **All movies:** displays popular TMDB movies or the latest TMDB search results.
- **Watched:** displays saved movies marked as watched.
- **To watch:** displays saved movies not yet marked as watched.
- **Favorites:** displays saved movies marked as favorites.

A popular or search movie is not automatically added to the user's collection. The user first selects **Add to My List**. After that, the user can mark it as watched, make it a favorite, or remove it.

## 11. Frontend and data storage

- **HTML (`index.html`):** creates the Dashboard, My List, Favorites, Add Movie, Explore pages, search form, and dialogs.
- **CSS (`css/style.css`):** controls the layout, movie cards, buttons, dialogs, responsive design, and light/dark themes.
- **JavaScript (`js/script.js`):** sends API requests, transforms movie data, generates cards, handles forms and button clicks, and updates the pages.

This project does not have a custom backend or database. TMDB provides the external movie data. The user's personal list is stored in a JavaScript array while the page is open, so manually added or saved movies are not permanently stored after refreshing the browser.

## 12. Important HTML IDs

| ID | Purpose |
|---|---|
| `dashboard` | Dashboard page with popular movies |
| `my-list` | User's saved movie page |
| `favorites` | User's favorite movies page |
| `add-movie` | Add Movie page |
| `explore` | Popular results, search results, and filters |
| `list-grid` | Popular movie cards on the Dashboard |
| `my-list-grid` | Cards in the user's collection |
| `favorites-grid` | Favorite movie cards |
| `explore-grid` | Explore and search result cards |
| `api-status` | API loading, success, empty-result, and error messages |
| `explore-search-form` | TMDB search form |
| `add-movie-form` | Add Movie form |
| `details-dialog` | Movie details dialog |
| `remove-dialog` | Remove confirmation dialog |
| `message-dialog` | General message dialog |

## 13. Current limitations and future improvements

- The movie API requires an internet connection and a valid TMDB API key.
- The API key is used in frontend JavaScript for this learning project and is visible to browser users.
- The personal movie list is not saved permanently after refreshing the page. `localStorage` or a backend/database could be added later.
- The application currently requests the first page of popular and search results. Pagination could be added as a future improvement.

This product uses the TMDB API but is not endorsed or certified by TMDB. TMDB's current attribution instructions also ask applications to display an approved TMDB logo in an About or Credits section. The project links to the official logo and attribution guidelines in its About section; add the approved logo asset there before publishing the application.
