export const CATEGORIES = [
  { id: 'cat-1', name: 'Biryani', icon: '🍚', count: 18 },
  { id: 'cat-2', name: 'Burgers', icon: '🍔', count: 24 },
  { id: 'cat-3', name: 'Pizza', icon: '🍕', count: 16 },
  { id: 'cat-4', name: 'Bowls', icon: '🥗', count: 14 },
  { id: 'cat-5', name: 'South Indian', icon: '🥞', count: 12 },
  { id: 'cat-6', name: 'Desserts', icon: '🍰', count: 15 },
];

export const DISHES = [
  {
    id: 'dish-1',
    name: 'Hyderabadi Dum Biryani',
    restaurant: 'Spice Courtyard',
    category: 'Biryani',
    description: 'Slow-cooked saffron basmati rice layered with aromatic spices and raita.',
    pricePaise: 29900,
    calories: 620,
    rating: 4.8,
    isVeg: false,
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dish-2',
    name: 'Smoky Paneer Tikka Bowl',
    restaurant: 'Green Hearth',
    category: 'Bowls',
    description: 'Char-grilled cottage cheese over herbed rice with mint chutney and slaw.',
    pricePaise: 24900,
    calories: 480,
    rating: 4.7,
    isVeg: true,
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dish-3',
    name: 'Crispy Classic Burger',
    restaurant: 'Urban Bun Co.',
    category: 'Burgers',
    description: 'Golden herb patty, aged cheddar, pickled jalapenos, and house garlic mayo.',
    pricePaise: 18900,
    calories: 540,
    rating: 4.6,
    isVeg: true,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dish-4',
    name: 'Wood-Fired Margherita',
    restaurant: 'Crust & Ember',
    category: 'Pizza',
    description: 'Blistered sourdough crust topped with San Marzano tomatoes and fresh basil.',
    pricePaise: 32900,
    calories: 710,
    rating: 4.9,
    isVeg: true,
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dish-5',
    name: 'Masala Dosa Platter',
    restaurant: 'Dakshin Kitchen',
    category: 'South Indian',
    description: 'Crisp fermented crepe filled with spiced potato masala, sambar, and chutneys.',
    pricePaise: 15900,
    calories: 410,
    rating: 4.8,
    isVeg: true,
    imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'dish-6',
    name: 'Belgian Chocolate Jar',
    restaurant: 'Velvet Crumbs',
    category: 'Desserts',
    description: 'Layered dark chocolate ganache, espresso sponge, and toasted hazelnuts.',
    pricePaise: 17900,
    calories: 460,
    rating: 4.9,
    isVeg: true,
    imageUrl: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=800&q=80',
  },
];

export const REVIEWS = [
  {
    id: 'rev-1',
    name: 'Aarav Mehta',
    role: 'Regular Customer',
    rating: 5,
    comment: 'Arrived piping hot in under 25 minutes. The Hyderabadi Biryani tasted freshly sealed from the pot!',
    avatar: 'AM',
  },
  {
    id: 'rev-2',
    name: 'Priya Sharma',
    role: 'Verified Order',
    rating: 5,
    comment: 'Love how clean the menu is and the veg filter actually works. My go-to for weekday lunch bowls.',
    avatar: 'PS',
  },
  {
    id: 'rev-3',
    name: 'Rohan Kulkarni',
    role: 'Food Enthusiast',
    rating: 4,
    comment: 'Great prices in ₹ with zero hidden surprises at checkout. The sourdough Margherita is a must-try.',
    avatar: 'RK',
  },
];

export function formatRupees(paise) {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
}

