// =========================================================
// STEP 1: TMDB API SETTINGS
// =========================================================

// This is your TMDB API key (v3).
const API_KEY = "180471f1d822e040f56bcdf4d99dc8ed";
const API_BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

// TMDB sends genre IDs. This object changes each ID into a readable name.
const GENRE_MAP = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Sci-Fi",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
};

// =========================================================
// STEP 2: MOVIE ARRAYS AND APP VARIABLES
// =========================================================

// This array contains only movies that the user saves to their own list.
// Restore the collection saved in this browser, if available.
let movies = loadMoviesFromStorage();

// These arrays contain movies received from TMDB.
let popularMovies = [];
let exploreResults = [];

// Keep custom movie IDs unique even after refreshing the page.
let nextId = getNextMovieId();
let currentFilter = "all";
let searchTitle = "";
let movieToRemove = null;
let latestSearchRequest = 0;

// Save only the user's own collection, not the temporary TMDB results.
function saveMoviesToStorage() {
  try {
    localStorage.setItem("movieTrackerMovies", JSON.stringify(movies));
    return true;
  } catch (error) {
    console.error("Could not save movies:", error);
    return false;
  }
}

// Read the saved JSON string and convert it back into an array.
function loadMoviesFromStorage() {
  try {
    const savedMovies = localStorage.getItem("movieTrackerMovies");

    if (savedMovies !== null) {
      const parsedMovies = JSON.parse(savedMovies);

      if (Array.isArray(parsedMovies)) {
        return parsedMovies;
      }
    }
  } catch (error) {
    console.error("Could not load saved movies:", error);
  }

  return [];
}

// Find the next available ID for movies added through the form.
function getNextMovieId() {
  let highestId = 0;

  for (let i = 0; i < movies.length; i++) {
    if (typeof movies[i].id === "string" && movies[i].id.startsWith("local-")) {
      const number = Number(movies[i].id.substring(6));

      if (Number.isInteger(number) && number > highestId) {
        highestId = number;
      }
    }
  }

  return highestId + 1;
}

// Read starter movies only when this browser has no saved collection.
async function loadMoviesFromJSON() {
  try {
    if (localStorage.getItem("movieTrackerMovies") !== null) {
      return;
    }

    const response = await fetch("movies.json");

    if (!response.ok) {
      throw new Error("Could not load movies.json");
    }

    const initialMovies = await response.json();

    if (!Array.isArray(initialMovies)) {
      throw new Error("movies.json must contain an array");
    }

    // Do not overwrite movies the user added while the file was loading.
    if (movies.length === 0 && localStorage.getItem("movieTrackerMovies") === null) {
      movies = initialMovies;
      nextId = getNextMovieId();
      saveMoviesToStorage();
      updateMoviePages();
    }
  } catch (error) {
    console.error("Could not load initial movies:", error);
  }
}

// =========================================================
// STEP 3: REQUEST DATA FROM TMDB
// =========================================================

// This function sends a request and returns the JSON response.
async function requestTMDB(endpoint, parameters) {
  const queryParameters = new URLSearchParams(parameters);

  // TMDB API v3 accepts the api_key query parameter.
  queryParameters.set("api_key", API_KEY);

  const requestURL = `${API_BASE_URL}${endpoint}?${queryParameters.toString()}`;
  const response = await fetch(requestURL);

  // Stop here when the server returns an unsuccessful status code.
  if (!response.ok) {
    throw new Error(`TMDB request failed. Status: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

// =========================================================
// STEP 4: CLEAN AND TRANSFORM TMDB MOVIE DATA
// =========================================================

// This function changes one TMDB movie into our movie object structure.
function cleanMovieData(apiMovie) {
  let movieGenres = [];

  if (Array.isArray(apiMovie.genre_ids)) {
    for (let i = 0; i < apiMovie.genre_ids.length; i++) {
      const genreName = GENRE_MAP[apiMovie.genre_ids[i]];

      if (genreName !== undefined) {
        movieGenres.push(genreName);
      }
    }
  }

  let movieYear = "Unknown";
  if (apiMovie.release_date !== undefined && apiMovie.release_date !== "") {
    movieYear = Number(apiMovie.release_date.substring(0, 4));
  }

  let moviePicture = "";
  if (apiMovie.poster_path !== null && apiMovie.poster_path !== undefined) {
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
    isInCollection: false,
  };
}

// Transform an array of TMDB movies into our movie object array.
function cleanMovieList(apiMovies) {
  let cleanedMovies = [];

  for (let i = 0; i < apiMovies.length; i++) {
    cleanedMovies.push(cleanMovieData(apiMovies[i]));
  }

  return cleanedMovies;
}

// =========================================================
// STEP 5: CREATE MOVIE CARD HTML
// =========================================================

// This helper safely displays text received from the API or a form.
function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

// displayCards only creates and returns HTML.
// It does not fetch data, clean data, or insert HTML into the page.
function displayCards(movieList) {
  let movieCards = "";

  if (movieList.length === 0) {
    return `<p class="empty-message">No movies found.</p>`;
  }

  for (let i = 0; i < movieList.length; i++) {
    const movie = movieList[i];
    const movieTitle = escapeHTML(movie.title);
    const movieGenre = escapeHTML(movie.genre);
    const releaseYear = escapeHTML(movie.year);
    const movieRating = Number(movie.rating || 0).toFixed(1);
    const moviePicture = escapeHTML(movie.picture || "");

    let movieActions = "";

    if (movie.isInCollection === true) {
      movieActions = `
        <button type="button" class="favorite-button ${movie.isFavorite ? "is-favorite" : ""}" data-id="${escapeHTML(movie.id)}" aria-label="Toggle favorite">${movie.isFavorite ? "♥" : "♡"}</button>
        <button type="button" class="watch-button ${movie.isWatched ? "is-watched" : ""}" data-id="${escapeHTML(movie.id)}">${movie.isWatched ? "Watched" : "To Watch"}</button>
        <button type="button" class="remove-button" data-id="${escapeHTML(movie.id)}">Remove</button>`;
    } else {
      movieActions = `
        <button type="button" class="watch-button add-to-list-button" data-id="${escapeHTML(movie.id)}">＋ Add to My List</button>`;
    }

    const movieCard = `
      <article class="poster-card" data-movie-id="${escapeHTML(movie.id)}">
        ${moviePicture !== "" ? `<img class="poster-image" src="${moviePicture}" alt="${movieTitle} poster" loading="lazy">` : ""}
        <span class="chip">★ ${movieRating}</span>
        <div class="card-info">
          <h3>${movieTitle}</h3>
          <div class="tags">
            <span>${movieGenre}</span>
            <span>${releaseYear}</span>
          </div>
          ${movieActions}
        </div>
      </article>`;

    movieCards = movieCards + movieCard;
  }

  return movieCards;
}

// This function puts returned HTML into the chosen movie grid.
// Keeping this separate means displayCards() only creates HTML.
function showCards(gridId, movieList) {
  const movieGrid = document.getElementById(gridId);

  if (movieGrid !== null) {
    movieGrid.innerHTML = displayCards(movieList);
  }
}

// =========================================================
// STEP 6: PREPARE API MOVIES WITH THE USER'S SAVED STATUS
// =========================================================

// A popular or search movie can also be in the user's collection.
// This function adds the saved watch/favorite status before displaying it.
function prepareMoviesForDisplay(movieList) {
  let preparedMovies = [];

  for (let i = 0; i < movieList.length; i++) {
    let movieForCard = {
      id: movieList[i].id,
      tmdbId: movieList[i].tmdbId,
      title: movieList[i].title,
      genre: movieList[i].genre,
      year: movieList[i].year,
      rating: movieList[i].rating,
      picture: movieList[i].picture,
      plot: movieList[i].plot,
      isWatched: false,
      isFavorite: false,
      isInCollection: false,
    };

    const savedMovie = movies.find(function (movie) {
      return movie.id === movieList[i].id;
    });

    if (savedMovie !== undefined) {
      movieForCard.isWatched = savedMovie.isWatched;
      movieForCard.isFavorite = savedMovie.isFavorite;
      movieForCard.isInCollection = true;
    }

    preparedMovies.push(movieForCard);
  }

  return preparedMovies;
}

// =========================================================
// STEP 7: FETCH POPULAR MOVIES WHEN THE PAGE LOADS
// =========================================================

const apiStatus = document.getElementById("api-status");

function showApiStatus(message, statusType) {
  if (apiStatus !== null) {
    apiStatus.textContent = message;
    apiStatus.className = "api-status";

    if (statusType !== undefined && statusType !== "") {
      apiStatus.classList.add(statusType);
    }
  }
}

async function fetchPopularMovies() {
  // Remember this value so a slower popular request cannot replace a newer search.
  const searchRequestAtStart = latestSearchRequest;
  const popularGrid = document.getElementById("list-grid");

  if (popularGrid !== null) {
    popularGrid.innerHTML = `<p class="empty-message">Loading popular movies...</p>`;
  }

  showApiStatus("Loading popular movies from TMDB...");

  try {
    const data = await requestTMDB("/movie/popular", {
      language: "en-US",
      page: "1",
    });

    if (!Array.isArray(data.results)) {
      throw new Error("The popular movies response did not contain a results array.");
    }

    popularMovies = cleanMovieList(data.results);

    if (latestSearchRequest === searchRequestAtStart) {
      exploreResults = popularMovies;
      showApiStatus(`Popular movies loaded: ${popularMovies.length} movies.`, "success");
    }

    updateMoviePages();
  } catch (error) {
    popularMovies = [];

    if (latestSearchRequest === searchRequestAtStart) {
      exploreResults = [];
      showApiStatus(`Could not load popular movies. ${error.message}`, "error");
    }

    updateMoviePages();
  }
}

// =========================================================
// STEP 8: SEARCH MOVIES USING THE TMDB SEARCH ENDPOINT
// =========================================================

async function searchMoviesFromAPI(searchTerm) {
  const cleanedSearchTerm = searchTerm.trim();
  const thisSearchRequest = latestSearchRequest + 1;
  latestSearchRequest = thisSearchRequest;
  searchTitle = cleanedSearchTerm;

  // An empty search shows the popular movies again.
  if (cleanedSearchTerm === "") {
    currentFilter = "all";
    exploreResults = popularMovies;
    updateFilterButtons();
    updateMoviePages();
    showApiStatus("Showing popular movies from TMDB.", "success");
    return;
  }

  currentFilter = "all";
  updateFilterButtons();
  showApiStatus(`Searching TMDB for "${cleanedSearchTerm}"...`);

  // Clear the old results while the new search is loading.
  exploreResults = [];
  updateMoviePages();

  try {
    const data = await requestTMDB("/search/movie", {
      query: cleanedSearchTerm,
      include_adult: "false",
      language: "en-US",
      page: "1",
    });

    // Ignore an older response if the user has already started another search.
    if (thisSearchRequest !== latestSearchRequest) {
      return;
    }

    if (!Array.isArray(data.results)) {
      throw new Error("The search response did not contain a results array.");
    }

    exploreResults = cleanMovieList(data.results);
    updateMoviePages();

    if (exploreResults.length === 0) {
      showApiStatus(`No movies were found for "${cleanedSearchTerm}". Try another title.`, "error");
    } else {
      showApiStatus(`Found ${exploreResults.length} movies for "${cleanedSearchTerm}".`, "success");
    }
  } catch (error) {
    if (thisSearchRequest !== latestSearchRequest) {
      return;
    }

    exploreResults = [];
    updateMoviePages();
    showApiStatus(`The movie search failed. ${error.message}`, "error");
  }
}

// =========================================================
// STEP 9: DISPLAY THE USER'S MOVIE COLLECTION AND STATISTICS
// =========================================================

function displayStats(movieList) {
  let watched = 0;
  let fav = 0;
  let total = movieList.length;

  const sideWatch = document.getElementById("side-watched");
  const sideTotal = document.getElementById("side-total");
  const sideFav = document.getElementById("side-fav");

  for (let i = 0; i < movieList.length; i++) {
    if (movieList[i].isWatched === true) watched++;
    if (movieList[i].isFavorite === true) fav++;
  }

  if (sideFav !== null) sideFav.textContent = fav;
  if (sideTotal !== null) sideTotal.textContent = total;
  if (sideWatch !== null) sideWatch.textContent = watched;
}

function filterMovies(movieList, filterType) {
  let filteredMovies = [];

  for (let i = 0; i < movieList.length; i++) {
    if (filterType === "all") {
      filteredMovies.push(movieList[i]);
    } else if (filterType === "to-watch" && movieList[i].isWatched === false) {
      filteredMovies.push(movieList[i]);
    } else if (filterType === "watched" && movieList[i].isWatched === true) {
      filteredMovies.push(movieList[i]);
    } else if (filterType === "favorites" && movieList[i].isFavorite === true) {
      filteredMovies.push(movieList[i]);
    }
  }

  return filteredMovies;
}

function updateFilterButtons() {
  const filterButtons = document.querySelectorAll(".filter-tab");

  for (let i = 0; i < filterButtons.length; i++) {
    filterButtons[i].classList.remove("active");

    if (filterButtons[i].getAttribute("data-filter") === currentFilter) {
      filterButtons[i].classList.add("active");
    }
  }
}

function updateMoviePages() {
  const favoriteMovies = filterMovies(movies, "favorites");
  const preparedPopularMovies = prepareMoviesForDisplay(popularMovies);

  let moviesToExplore = [];

  if (currentFilter === "all") {
    moviesToExplore = prepareMoviesForDisplay(exploreResults);
  } else {
    moviesToExplore = filterMovies(movies, currentFilter);

    if (searchTitle !== "") {
      moviesToExplore = searchMovies(moviesToExplore, searchTitle);
    }
  }

  showCards("list-grid", preparedPopularMovies);
  showCards("my-list-grid", movies);
  showCards("favorites-grid", favoriteMovies);
  showCards("explore-grid", moviesToExplore);
  displayStats(movies);

  const exploreCount = document.querySelector("#explore .result-count");
  if (exploreCount !== null) {
    exploreCount.textContent = `${moviesToExplore.length} movies`;
  }
}

// Search inside the user's own saved list (used with collection filters).
function searchMovies(movieList, searchText) {
  let moviesWeFound = [];

  for (let i = 0; i < movieList.length; i++) {
    if (movieList[i].title.toLowerCase().includes(searchText.toLowerCase())) {
      moviesWeFound.push(movieList[i]);
    }
  }

  return moviesWeFound;
}

// =========================================================
// STEP 10: ADD, WATCH, FAVORITE, AND REMOVE MOVIES
// =========================================================

function findMovieById(targetId) {
  let selectedMovie = movies.find(function (movie) {
    return movie.id === targetId;
  });

  if (selectedMovie !== undefined) {
    return selectedMovie;
  }

  selectedMovie = popularMovies.find(function (movie) {
    return movie.id === targetId;
  });

  if (selectedMovie !== undefined) {
    return selectedMovie;
  }

  selectedMovie = exploreResults.find(function (movie) {
    return movie.id === targetId;
  });

  return selectedMovie;
}

function addMovieToCollection(targetId) {
  const selectedMovie = findMovieById(targetId);

  if (selectedMovie === undefined) {
    showMessage("This movie could not be found.");
    return;
  }

  const alreadySaved = movies.some(function (movie) {
    return movie.id === selectedMovie.id;
  });

  if (alreadySaved === true) {
    showMessage("This movie is already in your list.");
    return;
  }

  const newMovie = {
    id: selectedMovie.id,
    tmdbId: selectedMovie.tmdbId,
    title: selectedMovie.title,
    genre: selectedMovie.genre,
    year: selectedMovie.year,
    rating: selectedMovie.rating,
    picture: selectedMovie.picture,
    plot: selectedMovie.plot,
    isWatched: false,
    isFavorite: false,
    isInCollection: true,
  };

  movies.push(newMovie);
  saveMoviesToStorage();
  updateMoviePages();
  showMessage(`"${newMovie.title}" was added to your list.`);
}

function addNewMovie(title, genre, year, rating, picture, plot, isWatched, isFavorite) {
  const newMovie = {
    id: `local-${nextId}`,
    tmdbId: null,
    title: title,
    genre: genre,
    year: year,
    rating: rating,
    picture: picture,
    plot: plot,
    isWatched: isWatched,
    isFavorite: isFavorite,
    isInCollection: true,
  };

  nextId++;
  movies.push(newMovie);
  saveMoviesToStorage();
}

function toggleWatch(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id === targetId) {
      movies[i].isWatched = !movies[i].isWatched;
    }
  }

  saveMoviesToStorage();
  updateMoviePages();
}

function toggleFavorite(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id === targetId) {
      movies[i].isFavorite = !movies[i].isFavorite;
    }
  }

  saveMoviesToStorage();
  updateMoviePages();
}

function removeMovie(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id === targetId) {
      movies.splice(i, 1);
      saveMoviesToStorage();
      break;
    }
  }

  updateMoviePages();
}

// =========================================================
// STEP 11: MESSAGE, DETAILS, AND THEME FUNCTIONS
// =========================================================

const messageDialog = document.getElementById("message-dialog");
const dialogMessage = document.getElementById("dialog-message");

function showMessage(messageText) {
  if (dialogMessage !== null && messageDialog !== null) {
    dialogMessage.textContent = messageText;
    messageDialog.showModal();
  }
}

const toggleBtn = document.getElementById("theme-toggle");
const body = document.querySelector("body");

if (toggleBtn !== null) {
  toggleBtn.addEventListener("click", function () {
    if (body.getAttribute("data-theme") === "dark") {
      body.removeAttribute("data-theme");
      toggleBtn.textContent = "🌙";
      toggleBtn.setAttribute("aria-label", "Switch to dark mode");
    } else {
      body.setAttribute("data-theme", "dark");
      toggleBtn.textContent = "☀️";
      toggleBtn.setAttribute("aria-label", "Switch to light mode");
    }
  });
}

const navigationBtns = document.querySelectorAll(".nav-link");
const views = document.querySelectorAll(".page-section");

function showView(viewId) {
  for (let i = 0; i < navigationBtns.length; i++) {
    navigationBtns[i].classList.remove("active");
  }

  for (let i = 0; i < views.length; i++) {
    views[i].classList.remove("active");
  }

  const selectedView = document.getElementById(viewId);
  if (selectedView !== null) {
    selectedView.classList.add("active");
  }

  for (let i = 0; i < navigationBtns.length; i++) {
    if (navigationBtns[i].getAttribute("href") === `#${viewId}`) {
      navigationBtns[i].classList.add("active");
    }
  }
}

for (let i = 0; i < navigationBtns.length; i++) {
  navigationBtns[i].addEventListener("click", function (event) {
    event.preventDefault();
    const viewId = event.currentTarget.getAttribute("href").substring(1);
    showView(viewId);
  });
}

const pageLinks = document.querySelectorAll('a[href^="#"]:not(.nav-link)');
for (let i = 0; i < pageLinks.length; i++) {
  pageLinks[i].addEventListener("click", function (event) {
    const viewId = event.currentTarget.getAttribute("href").substring(1);
    const linkedView = document.getElementById(viewId);

    if (linkedView !== null && linkedView.classList.contains("page-section")) {
      event.preventDefault();
      showView(viewId);
    }
  });
}

// =========================================================
// STEP 12: ADD MOVIE FORM
// =========================================================

const addMovieForm = document.getElementById("add-movie-form");
const formMessage = document.getElementById("form-message");

if (addMovieForm !== null) {
  addMovieForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("movie-title").value.trim();
    const genre = document.getElementById("movie-genre").value;
    const year = Number(document.getElementById("movie-year").value);
    const rating = Number(document.getElementById("movie-rating").value);
    const picture = document.getElementById("movie-picture").value.trim();
    const plot = document.getElementById("movie-plot").value.trim();
    const isWatched = document.getElementById("movie-status").value === "Watched";
    const isFavorite = addMovieForm.querySelector('input[name="favorite"]').checked;

    if (title === "" || genre === "" || year === 0 || rating === 0) {
      formMessage.textContent = "Please complete the title, genre, year, and rating fields.";
      formMessage.classList.remove("success");
      return;
    }

    if (year < 1900 || year > 2099) {
      formMessage.textContent = "Please enter a valid release year.";
      formMessage.classList.remove("success");
      return;
    }

    addNewMovie(title, genre, year, rating, picture, plot, isWatched, isFavorite);
    updateMoviePages();
    addMovieForm.reset();

    formMessage.textContent = `"${title}" was added to your movie collection!`;
    formMessage.classList.add("success");
  });

  addMovieForm.addEventListener("input", function () {
    formMessage.textContent = "";
    formMessage.classList.remove("success");
  });
}

// =========================================================
// STEP 13: MOVIE CARD BUTTONS AND DETAILS
// =========================================================

const movieGrids = document.querySelectorAll(".movie-grid");
const detailsDialog = document.getElementById("details-dialog");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalMeta = document.getElementById("modal-meta");
const modalPlot = document.getElementById("modal-plot");
const removeDialog = document.getElementById("remove-dialog");

function showMovieDetails(targetId) {
  const selectedMovie = findMovieById(targetId);

  if (selectedMovie === undefined || selectedMovie === null) {
    return;
  }

  modalImage.src = selectedMovie.picture || "";
  modalImage.alt = selectedMovie.title + " poster";
  modalTitle.textContent = selectedMovie.title;
  modalMeta.textContent = `${selectedMovie.genre} | ${selectedMovie.year} | ★ ${Number(selectedMovie.rating).toFixed(1)}/10`;
  modalPlot.textContent = selectedMovie.plot || "No plot summary has been added yet.";
  detailsDialog.showModal();
}

for (let i = 0; i < movieGrids.length; i++) {
  movieGrids[i].addEventListener("click", function (event) {
    const clickedButton = event.target.closest("button");

    if (clickedButton !== null && clickedButton.classList.contains("watch-button")) {
      const targetId = clickedButton.getAttribute("data-id");

      if (clickedButton.classList.contains("add-to-list-button")) {
        addMovieToCollection(targetId);
      } else {
        toggleWatch(targetId);
      }
    } else if (clickedButton !== null && clickedButton.classList.contains("favorite-button")) {
      toggleFavorite(clickedButton.getAttribute("data-id"));
    } else if (clickedButton !== null && clickedButton.classList.contains("remove-button")) {
      movieToRemove = clickedButton.getAttribute("data-id");
      removeDialog.showModal();
    } else if (clickedButton === null) {
      const movieCard = event.target.closest(".poster-card");

      if (movieCard !== null) {
        showMovieDetails(movieCard.getAttribute("data-movie-id"));
      }
    }
  });
}

const closeDetailsBtn = document.querySelector("[data-action='close-details']");
if (closeDetailsBtn !== null) {
  closeDetailsBtn.addEventListener("click", function () {
    detailsDialog.close();
  });
}

const closeMessageBtn = document.querySelector("[data-action='close-message']");
if (closeMessageBtn !== null) {
  closeMessageBtn.addEventListener("click", function () {
    messageDialog.close();
  });
}

const confirmRemoveBtn = document.getElementById("confirm-remove");
const cancelRemoveBtn = document.getElementById("cancel-remove");

if (confirmRemoveBtn !== null) {
  confirmRemoveBtn.addEventListener("click", function () {
    if (movieToRemove !== null) {
      removeMovie(movieToRemove);
    }

    movieToRemove = null;
    removeDialog.close();
    showMessage("The movie was removed from your collection.");
  });
}

if (cancelRemoveBtn !== null) {
  cancelRemoveBtn.addEventListener("click", function () {
    movieToRemove = null;
    removeDialog.close();
  });
}

// =========================================================
// STEP 14: EXPLORE SEARCH, FILTERS, AND QUICK SEARCH
// =========================================================

const exploreSearchForm = document.getElementById("explore-search-form");
const exploreSearchInput = document.getElementById("explore-search-input");

if (exploreSearchForm !== null) {
  exploreSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchMoviesFromAPI(exploreSearchInput.value);
  });
}

const filterButtons = document.querySelectorAll(".filter-tab");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function (event) {
    latestSearchRequest++;
    currentFilter = event.currentTarget.getAttribute("data-filter");
    updateFilterButtons();
    updateMoviePages();
  });
}

// Press Enter in the top search field to search TMDB too.
const quickSearchInput = document.getElementById("quick-search-input");
if (quickSearchInput !== null) {
  quickSearchInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      const searchText = quickSearchInput.value.trim();
      exploreSearchInput.value = searchText;
      showView("explore");
      searchMoviesFromAPI(searchText);
    }
  });
}

// =========================================================
// STEP 15: START THE APPLICATION
// =========================================================

showView("dashboard");
updateMoviePages();
loadMoviesFromJSON();
fetchPopularMovies();
