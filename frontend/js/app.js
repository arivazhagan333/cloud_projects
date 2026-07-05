document.addEventListener('DOMContentLoaded', () => {
  let allFoods = [];
  let activeCategory = 'all';
  let searchQuery = '';

  const foodGrid = document.getElementById('food-grid');
  const searchInput = document.getElementById('menu-search');
  const categoriesContainer = document.getElementById('categories-container');

  // Initial Fetch
  const fetchMenu = async () => {
    try {
      if (foodGrid) {
        foodGrid.innerHTML = '<div class="empty-state">Loading delicious options...</div>';
      }
      const res = await fetch('/api/foods');
      if (!res.ok) throw new Error('Menu fetch failed');
      allFoods = await res.json();
      renderMenu();
    } catch (e) {
      console.error(e);
      if (foodGrid) {
        foodGrid.innerHTML = '<div class="empty-state"><p>Failed to load the menu. Please make sure the backend is running.</p></div>';
      }
    }
  };

  // Render menu to DOM
  const renderMenu = () => {
    if (!foodGrid) return;

    // Filter by category and search query
    const filteredFoods = allFoods.filter(food => {
      const matchCategory = activeCategory === 'all' || food.category.toLowerCase() === activeCategory.toLowerCase();
      const matchSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (food.description && food.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchCategory && matchSearch;
    });

    if (filteredFoods.length === 0) {
      foodGrid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-state-icon">🔍</div>
          <p>No culinary items match your search.</p>
        </div>`;
      return;
    }

    foodGrid.innerHTML = '';
    filteredFoods.forEach(food => {
      const card = document.createElement('div');
      card.className = 'glass-card food-card';
      
      const imgPath = food.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500';
      
      card.innerHTML = `
        <div class="food-img-container">
          <span class="category-tag">${food.category}</span>
          <img src="${imgPath}" alt="${food.name}" onerror="this.src='https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500'">
        </div>
        <div class="food-info">
          <h3 class="food-title">${food.name}</h3>
          <p class="food-desc">${food.description || 'No description available for this delicious creation.'}</p>
          <div class="food-footer">
            <span class="food-price">$${parseFloat(food.price).toFixed(2)}</span>
            <button class="btn btn-primary" onclick="handleAdd(${JSON.stringify(food).replace(/"/g, '&quot;')})">
              Add to Cart
            </button>
          </div>
        </div>
      `;
      foodGrid.appendChild(card);
    });
  };

  // Add click handlers for categories
  if (categoriesContainer) {
    categoriesContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('category-chip')) {
        // Toggle Active
        document.querySelectorAll('.category-chip').forEach(c => c.classList.remove('active'));
        e.target.classList.add('active');
        
        activeCategory = e.target.getAttribute('data-category');
        renderMenu();
      }
    });
  }

  // Add search typing handlers
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderMenu();
    });
  }

  // Handle addition inside global scope so HTML string binds work
  window.handleAdd = (food) => {
    AeroCart.addToCart(food);
    showToast(`${food.name} added to cart!`);
  };

  const showToast = (message) => {
    const toast = document.getElementById('toast');
    if (toast) {
      toast.innerText = message;
      toast.style.display = 'block';
      setTimeout(() => {
        toast.style.display = 'none';
      }, 2500);
    }
  };

  // Start initialization
  if (foodGrid) {
    fetchMenu();
  }
});
