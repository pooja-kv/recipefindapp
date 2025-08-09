const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const recipesContainer = document.getElementById("recipes");
const favoritesContainer = document.getElementById("favorites");
const categorySelect = document.getElementById("categorySelect");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Fetch Categories for Filter
async function fetchCategories() {
  const res = await fetch("https://www.themealdb.com/api/json/v1/1/list.php?c=list");
  const data = await res.json();
  data.meals.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat.strCategory;
    option.textContent = cat.strCategory;
    categorySelect.appendChild(option);
  });
}
fetchCategories();

// Fetch Recipes
async function fetchRecipes(query = "", category = "") {
  recipesContainer.innerHTML = "<p>Loading...</p>";
  try {
    let url;
    if (query) {
      // Search by name
      url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
    } else if (category) {
      // Filter by category
      url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`;
    } else {
      // Default - show some recipes
      url = `https://www.themealdb.com/api/json/v1/1/search.php?s=`;
    }

    const res = await fetch(url);
    const data = await res.json();
    displayRecipes(data.meals, recipesContainer, false);
  } catch (error) {
    recipesContainer.innerHTML = "<p>Error fetching recipes.</p>";
  }
}

// Display Recipes
function displayRecipes(meals, container, isFavorite) {
  container.innerHTML = "";
  if (!meals) {
    container.innerHTML = "<p>No recipes found.</p>";
    return;
  }

  meals.forEach(meal => {
    const card = document.createElement("div");
    card.classList.add("recipe-card");

    const isFav = favorites.some(fav => fav.idMeal === meal.idMeal);

    card.innerHTML = `
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>${meal.strMeal}</h3>
      <button onclick="viewRecipe('${meal.idMeal}')">View Recipe</button>
      <button onclick="toggleFavorite(${JSON.stringify(meal).replace(/"/g, '&quot;')})">
        ${isFav ? "★ Remove" : "☆ Favorite"}
      </button>
    `;

    container.appendChild(card);
  });
}

// View Recipe
function viewRecipe(id) {
  window.open(`https://www.themealdb.com/meal/${id}`, "_blank");
}

// Toggle Favorite
function toggleFavorite(meal) {
  const index = favorites.findIndex(fav => fav.idMeal === meal.idMeal);
  if (index > -1) {
    favorites.splice(index, 1);
  } else {
    favorites.push(meal);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayFavorites();
  fetchRecipes(searchInput.value.trim(), categorySelect.value);
}

// Display Favorites
function displayFavorites() {
  displayRecipes(favorites, favoritesContainer, true);
}
displayFavorites();

// Event Listeners
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  const category = categorySelect.value;

  // If user typed something → search by name
  if (query) {
    fetchRecipes(query);
  } 
  // If search is empty → use category
  else {
    fetchRecipes("", category);
  }
});

categorySelect.addEventListener("change", () => {
  const query = searchInput.value.trim();
  const category = categorySelect.value;

  // If user typed something → search by name
  if (query) {
    fetchRecipes(query);
  } 
  // If search empty → filter by category
  else {
    fetchRecipes("", category);
  }
});


