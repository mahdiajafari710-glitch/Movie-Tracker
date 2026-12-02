// Movie data
let movies = [
  {
    id: 1,
    title: "Spider-Man: Into the Spider-Verse",
    genre: "Animation",
    year: 2018,
    rating: 9,
    picture: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
    plot: "Miles Morales becomes Spider-Man and meets other Spider-people from different dimensions.",
    isWatched: false,
    isFavorite: false,
  },
  {
    id: 2,
    title: "The Dark Knight",
    genre: "Action",
    year: 2008,
    rating: 10,
    picture: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    plot: "Batman faces the Joker, a criminal mastermind who brings chaos to Gotham City.",
    isWatched: true,
    isFavorite: false,
  },
  {
    id: 3,
    title: "Inception",
    genre: "Sci-Fi",
    year: 2010,
    rating: 9,
    picture: "https://image.tmdb.org/t/p/w500/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    plot: "A skilled thief enters people's dreams to steal secrets and is offered one last job.",
    isWatched: false,
    isFavorite: true,
  },
  {
    id: 4,
    title: "Coco",
    genre: "Animation",
    year: 2017,
    rating: 8,
    picture: "https://image.tmdb.org/t/p/w500/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg",
    plot: "Aspiring musician Miguel journeys to the Land of the Dead to learn about his family.",
    isWatched: false,
    isFavorite: false,
  },
];

let nextId = 5;
let currentFilter = "all";
let searchTitle = "";
let movieToRemove = null;

// create movie cards
// input --> movie list and the id of the place where cards should appear
function displayCards(movieList, placeId) {
  let movieCards = "";

  for (let i = 0; i < movieList.length; i = i + 1) {
    let {
      id: movieId,
      title: movieTitle,
      genre: movieGenre,
      year: releaseYear,
      rating: movieRating,
      picture: moviePicture,
    } = movieList[i];

    let movieCard = `
      <article class="poster-card" data-movie-id="${movieId}" style="background-image: url('${moviePicture || ""}');">
        <span class="chip">★ ${movieRating}</span>
        <button type="button" class="favorite-button ${movieList[i].isFavorite ? "is-favorite" : ""}" data-id="${movieId}" aria-label="Toggle favorite">${movieList[i].isFavorite ? "❤️" : "🖤"}</button>
        <div class="card-info">
          <h3>${movieTitle}</h3>
          <div class="tags">
            <span>${movieGenre}</span>
            <span>${releaseYear}</span>
          </div>
          <button type="button" class="watch-button ${movieList[i].isWatched ? "is-watched" : ""}" data-id="${movieId}">${movieList[i].isWatched ? "Watched" : "To Watch"}</button>
          <button type="button" class="remove-button" data-id="${movieId}">Remove</button>
        </div>
      </article>`;

    movieCards = movieCards + movieCard;
  }

  if (movieList.length == 0) {
    movieCards = `<p class="empty-message">No movies found.</p>`;
  }

  const movieGrid = document.getElementById(placeId);
  if (movieGrid !== null) {
    movieGrid.innerHTML = movieCards;
  }
}

// display the movie statistics
function displayStats(movies) {
  let watched = 0;
  let fav = 0;
  let total = movies.length;

  const sideWatch = document.getElementById("side-watched");
  const sideTotal = document.getElementById("side-total");
  const sideFav = document.getElementById("side-fav");

  for (let i = 0; i < movies.length; i++) {
    if (movies[i].isWatched == true) watched++;
    if (movies[i].isFavorite == true) fav++;
  }

  if (sideFav !== null) sideFav.textContent = fav;
  if (sideTotal !== null) sideTotal.textContent = total;
  if (sideWatch !== null) sideWatch.textContent = watched;
}

// show a message in the message dialog
const messageDialog = document.getElementById("message-dialog");
const dialogMessage = document.getElementById("dialog-message");

function showMessage(messageText) {
  if (dialogMessage !== null && messageDialog !== null) {
    dialogMessage.textContent = messageText;
    messageDialog.showModal();
  }
}

// toggle light and dark mode
const toggleBtn = document.getElementById("theme-toggle");
const body = document.querySelector("body");

if (toggleBtn !== null) {
  toggleBtn.addEventListener("click", function () {
    if (body.getAttribute("data-theme") == "dark") {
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

// navigation: show one page at a time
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
  if (selectedView !== null) selectedView.classList.add("active");

  for (let i = 0; i < navigationBtns.length; i++) {
    if (navigationBtns[i].getAttribute("href") == "#" + viewId) {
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

// make links and buttons that point to another page work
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

// create a new movie object and put it in the movies array
function addNewMovie(title, genre, year, rating, picture, plot, isWatched, isFavorite) {
  let newMovie = {
    id: nextId,
    title: title,
    genre: genre,
    year: year,
    rating: rating,
    picture: picture,
    plot: plot,
    isWatched: isWatched,
    isFavorite: isFavorite,
  };

  nextId++;
  movies.push(newMovie);
}

// connect the Add Movie form to the addNewMovie function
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
    const isWatched = document.getElementById("movie-status").value == "Watched";
    const isFavorite = addMovieForm.querySelector('input[name="favorite"]').checked;

    if (title == "" || genre == "" || year == 0 || rating == 0) {
      formMessage.textContent = "Please complete the title, genre, year, and rating fields.";
      formMessage.classList.remove("success");
      return;
    }

    if (year < 1900 || year > 2027) {
      formMessage.textContent = "Please enter a valid release year.";
      formMessage.classList.remove("success");
      return;
    }

    addNewMovie(title, genre, year, rating, picture, plot, isWatched, isFavorite);
    updateMoviePages();
    addMovieForm.reset();

    // Show the success message at the bottom of the form using textContent.
    formMessage.textContent = `\"${title}\" was added to your movie collection!`;
    formMessage.classList.add("success");
  });

  // Clear the previous message when the user starts entering another movie.
  addMovieForm.addEventListener("input", function () {
    formMessage.textContent = "";
    formMessage.classList.remove("success");
  });
}

// watch, favorite, remove and details actions for all movie cards
const movieGrids = document.querySelectorAll(".movie-grid");
const detailsDialog = document.getElementById("details-dialog");
const modalImage = document.getElementById("modal-image");
const modalTitle = document.getElementById("modal-title");
const modalMeta = document.getElementById("modal-meta");
const modalPlot = document.getElementById("modal-plot");
const removeDialog = document.getElementById("remove-dialog");

for (let i = 0; i < movieGrids.length; i++) {
  movieGrids[i].addEventListener("click", function (event) {
    const clickedButton = event.target.closest("button");

    if (clickedButton !== null && clickedButton.classList.contains("watch-button")) {
      toggleWatch(clickedButton.getAttribute("data-id"));
    } else if (clickedButton !== null && clickedButton.classList.contains("favorite-button")) {
      toggleFavorite(clickedButton.getAttribute("data-id"));
    } else if (clickedButton !== null && clickedButton.classList.contains("remove-button")) {
      movieToRemove = clickedButton.getAttribute("data-id");
      removeDialog.showModal();
    } else if (clickedButton === null) {
      const movieCard = event.target.closest(".poster-card");
      if (movieCard !== null) showMovieDetails(movieCard.getAttribute("data-movie-id"));
    }
  });
}

// show the selected movie information in a dialog
function showMovieDetails(targetId) {
  let selectedMovie = movies.find(function (movie) {
    return movie.id == targetId;
  });

  if (selectedMovie == null) return;

  modalImage.src = selectedMovie.picture || "";
  modalImage.alt = selectedMovie.title + " poster";
  modalTitle.textContent = selectedMovie.title;
  modalMeta.textContent = `${selectedMovie.genre} | ${selectedMovie.year} | ★ ${selectedMovie.rating}/10`;
  modalPlot.textContent = selectedMovie.plot || "No plot summary has been added yet.";
  detailsDialog.showModal();
}

// close movie details dialog
const closeDetailsBtn = document.querySelector("[data-action='close-details']");
if (closeDetailsBtn !== null) {
  closeDetailsBtn.addEventListener("click", function () {
    detailsDialog.close();
  });
}

// close the message dialog
const closeMessageBtn = document.querySelector("[data-action='close-message']");
if (closeMessageBtn !== null) {
  closeMessageBtn.addEventListener("click", function () {
    messageDialog.close();
  });
}

// confirm or cancel removing a movie
const confirmRemoveBtn = document.getElementById("confirm-remove");
const cancelRemoveBtn = document.getElementById("cancel-remove");

if (confirmRemoveBtn !== null) {
  confirmRemoveBtn.addEventListener("click", function () {
    if (movieToRemove !== null) removeMovie(movieToRemove);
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

// toggle watched status
function toggleWatch(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id == targetId) {
      movies[i].isWatched = !movies[i].isWatched;
    }
  }
  updateMoviePages();
}

// toggle favorite status
function toggleFavorite(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id == targetId) {
      movies[i].isFavorite = !movies[i].isFavorite;
    }
  }
  updateMoviePages();
}

// remove a movie from the array
function removeMovie(targetId) {
  for (let i = 0; i < movies.length; i++) {
    if (movies[i].id == targetId) {
      movies.splice(i, 1);
      break;
    }
  }
  updateMoviePages();
}

// search the collection of movies for a title
function searchMovies(movies, searchTitle) {
  let moviesWeFound = [];
  for (let i = 0; i < movies.length; i = i + 1) {
    if (movies[i].title.toLowerCase().includes(searchTitle.toLowerCase())) {
      moviesWeFound.push(movies[i]);
    }
  }
  return moviesWeFound;
}

// filter movies by watched status or favorites
function filterMovies(movies, filterType) {
  let filteredMovies = [];
  for (let i = 0; i < movies.length; i++) {
    if (filterType == "all") {
      filteredMovies.push(movies[i]);
    } else if (filterType == "to-watch" && !movies[i].isWatched) {
      filteredMovies.push(movies[i]);
    } else if (filterType == "watched" && movies[i].isWatched) {
      filteredMovies.push(movies[i]);
    } else if (filterType == "favorites" && movies[i].isFavorite) {
      filteredMovies.push(movies[i]);
    }
  }
  return filteredMovies;
}

// update all movie pages and statistics
function updateMoviePages() {
  let favoriteMovies = filterMovies(movies, "favorites");
  let exploreMovies = filterMovies(movies, currentFilter);

  if (searchTitle !== "") exploreMovies = searchMovies(exploreMovies, searchTitle);

  displayCards(movies, "list-grid");
  displayCards(movies, "my-list-grid");
  displayCards(favoriteMovies, "favorites-grid");
  displayCards(exploreMovies, "explore-grid");
  displayStats(movies);
}

// search form on the Explore page
const exploreSearchForm = document.getElementById("explore-search-form");
const exploreSearchInput = document.getElementById("explore-search-input");
if (exploreSearchForm !== null) {
  exploreSearchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    searchTitle = exploreSearchInput.value.trim();
    updateMoviePages();
  });
}

if (exploreSearchInput !== null) {
  exploreSearchInput.addEventListener("input", function () {
    searchTitle = exploreSearchInput.value.trim();
    updateMoviePages();
  });
}

// filter buttons on the Explore page
const filterBtns = document.querySelectorAll(".filter-tab");
for (let i = 0; i < filterBtns.length; i++) {
  filterBtns[i].addEventListener("click", function (event) {
    currentFilter = event.currentTarget.getAttribute("data-filter");
    for (let j = 0; j < filterBtns.length; j++) {
      filterBtns[j].classList.remove("active");
    }
    event.currentTarget.classList.add("active");
    updateMoviePages();
  });
}

// quick search in the top bar
const quickSearchInput = document.getElementById("quick-search-input");
if (quickSearchInput !== null) {
  quickSearchInput.addEventListener("input", function () {
    const quickResults = searchMovies(movies, quickSearchInput.value.trim());
    displayCards(quickResults, "list-grid");
    showView("dashboard");
  });
}

// show the dashboard and display the movies when the website opens
showView("dashboard");
updateMoviePages();
