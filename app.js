
const movieGrid = document.getElementById("movieGrid");
const seriesGrid = document.getElementById("seriesGrid");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const API_COUNTRY = "pk";

function getShows(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.shows)) return data.shows;
  if (Array.isArray(data.results)) return data.results;
  return [];
}

function getPoster(show) {
  return (
    show.imageSet?.verticalPoster?.w480 ||
    show.imageSet?.verticalPoster?.w360 ||
    show.imageSet?.verticalPoster?.w240 ||
    show.poster ||
    ""
  );
}

function createCard(show) {
  const card = document.createElement("article");
  card.className = "movie-card";

  const poster = getPoster(show);
  const title = show.title || "Untitled";
  const year = show.releaseYear || show.year || "Year unknown";
  const rating = show.imdbRating
    ? `⭐ ${show.imdbRating}`
    : "";

  card.innerHTML = `
    <div class="movie-poster">
      ${
        poster
          ? `<img src="${poster}" alt="" loading="lazy">`
          : `<div class="poster-placeholder">SHOWBOX</div>`
      }
    </div>
    <div class="movie-info">
      <h3></h3>
      <p>${year} ${rating}</p>
    </div>
  `;

  card.querySelector("h3").textContent = title;

  return card;
}

function showCards(container, shows, message) {
  container.innerHTML = "";

  if (!shows.length) {
    container.textContent = message;
    return;
  }

  shows.forEach(show => {
    container.appendChild(createCard(show));
  });
}

async function loadPopular(type, container) {
  container.textContent = "Loading...";

  try {
    const response = await fetch(
      `/api/popular?type=${type}&country=${API_COUNTRY}`
    );

    if (!response.ok) {
      throw new Error("API request failed");
    }

    const data = await response.json();
    const shows = getShows(data);

    showCards(container, shows, "No shows found.");
  } catch (error) {
    console.error(error);
    container.textContent =
      "Could not load shows. Please try again later.";
  }
}

async function searchShows() {
  const query = searchInput.value.trim();

  if (!query) {
    searchInput.focus();
    return;
  }

  movieGrid.textContent = "Searching...";
  seriesGrid.innerHTML = "";

  try {
    const response = await fetch(
      `/api/search?query=${encodeURIComponent(query)}&country=${API_COUNTRY}`
    );

    if (!response.ok) {
      throw new Error("Search request failed");
    }

    const data = await response.json();
    const shows = getShows(data);

    showCards(movieGrid, shows, "No matching movies or shows found.");
  } catch (error) {
    console.error(error);
    movieGrid.textContent = "Search failed. Please try again.";
  }
}

searchBtn?.addEventListener("click", searchShows);

searchInput?.addEventListener("keydown", event => {
  if (event.key === "Enter") {
    searchShows();
  }
});

loadPopular("movie", movieGrid);
loadPopular("series", seriesGrid);
