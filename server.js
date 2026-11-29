
require("dotenv").config();

const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const API_HOST = "streaming-availability.p.rapidapi.com";
const API_KEY = process.env.RAPIDAPI_KEY;

app.use(express.static(path.join(__dirname)));

async function callAPI(endpoint, params) {
  if (!API_KEY) {
    throw new Error("RAPIDAPI_KEY is missing in .env");
  }

  const url = new URL(
    `https://${API_HOST}${endpoint}`
  );

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "x-rapidapi-host": API_HOST,
      "x-rapidapi-key": API_KEY
    }
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `API error: ${response.status}`);
  }

  return data;
}

// Popular movies and series
app.get("/api/popular", async (req, res) => {
  try {
    const type = req.query.type === "series" ? "series" : "movie";

    const data = await callAPI("/shows/search/filters", {
      country: req.query.country || "pk",
      series_granularity: "show",
      order_direction: "desc",
      order_by: "popularity",
      output_language: "en",
      show_type: type
    });

    res.json(data);
  } catch (error) {
    console.error("Popular API Error:", error.message);
    res.status(500).json({ error: "Could not load shows." });
  }
});

// Search movies and series
app.get("/api/search", async (req, res) => {
  try {
    const title = String(req.query.query || "").trim();

    if (!title) {
      return res.status(400).json({
        error: "Please enter a search title."
      });
    }

    const data = await callAPI("/shows/search/title", {
      country: req.query.country || "pk",
      title,
      series_granularity: "show",
      output_language: "en"
    });

    res.json(data);
  } catch (error) {
    console.error("Search API Error:", error.message);
    res.status(500).json({ error: "Search failed." });
  }
});

// API health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "SHOWBOX server is running."
  });
});

app.listen(PORT, () => {
  console.log(`SHOWBOX server running on port ${PORT}`);
});
