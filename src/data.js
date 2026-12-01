export const categories = ['All', 'Starters', 'Biryani', 'Curries', 'South Indian', 'Breads', 'Drinks'];

// veg: true = green dot, false = red dot (Indian veg / non-veg marking)
const baseMenu = [
  { id: 1, name: 'Punjabi Samosa', category: 'Starters', price: 60, emoji: '🥟', veg: true, tag: 'Bestseller', desc: 'Crispy pastry stuffed with spiced potato and peas, served with mint & tamarind chutney.', hue: 38 },
  { id: 2, name: 'Paneer Tikka', category: 'Starters', price: 249, emoji: '🧀', veg: true, tag: 'Tandoor', desc: 'Cottage cheese marinated in yogurt and spices, chargrilled with peppers and onion.', hue: 20 },
  { id: 3, name: 'Chicken 65', category: 'Starters', price: 279, emoji: '🍗', veg: false, tag: 'Spicy', desc: 'Hyderabad-style fried chicken tossed with curry leaves, garlic and green chilli.', hue: 4 },
  { id: 4, name: 'Onion Pakoda', category: 'Starters', price: 99, emoji: '🧅', veg: true, tag: 'Tea-time', desc: 'Crunchy onion fritters in spiced gram flour batter.', hue: 30 },

  { id: 5, name: 'Hyderabadi Chicken Dum Biryani', category: 'Biryani', price: 329, emoji: '🍛', veg: false, tag: 'Signature', desc: 'Slow-cooked dum biryani with basmati rice, saffron, fried onions, raita and salan.', hue: 28 },
  { id: 6, name: 'Mutton Biryani', category: 'Biryani', price: 429, emoji: '🍖', veg: false, tag: 'Weekend special', desc: 'Tender mutton layered with fragrant rice and whole spices, cooked on dum.', hue: 14 },
  { id: 7, name: 'Veg Dum Biryani', category: 'Biryani', price: 249, emoji: '🍚', veg: true, tag: 'Veg', desc: 'Seasonal vegetables and paneer with aromatic basmati, mint and saffron.', hue: 45 },

  { id: 8, name: 'Butter Chicken', category: 'Curries', price: 319, emoji: '🍲', veg: false, tag: 'Bestseller', desc: 'Tandoori chicken simmered in a rich, creamy tomato-butter gravy.', hue: 18 },
  { id: 9, name: 'Paneer Butter Masala', category: 'Curries', price: 269, emoji: '🧈', veg: true, tag: 'Veg', desc: 'Soft paneer cubes in a smooth, mildly sweet makhani gravy.', hue: 32 },
  { id: 10, name: 'Dal Tadka', category: 'Curries', price: 179, emoji: '🥣', veg: true, tag: 'Comfort food', desc: 'Yellow lentils tempered with ghee, cumin, garlic and red chilli.', hue: 48 },
  { id: 11, name: 'Andhra Chicken Curry', category: 'Curries', price: 299, emoji: '🌶️', veg: false, tag: 'Spicy', desc: 'Home-style fiery chicken curry with freshly ground masala.', hue: 0 },

  { id: 12, name: 'Masala Dosa', category: 'South Indian', price: 119, emoji: '🫓', veg: true, tag: 'Breakfast', desc: 'Crispy rice crepe filled with potato masala, served with sambar and chutneys.', hue: 40 },
  { id: 13, name: 'Idli Sambar (3 pcs)', category: 'South Indian', price: 79, emoji: '⚪', veg: true, tag: 'Light', desc: 'Soft steamed rice cakes with hot sambar and coconut chutney.', hue: 50 },
  { id: 14, name: 'Medu Vada (2 pcs)', category: 'South Indian', price: 89, emoji: '🍩', veg: true, tag: 'Crispy', desc: 'Golden lentil doughnuts, crisp outside and fluffy inside.', hue: 35 },

  { id: 15, name: 'Butter Naan', category: 'Breads', price: 49, emoji: '🫓', veg: true, tag: 'Tandoor', desc: 'Soft leavened bread from the tandoor, brushed with butter.', hue: 42 },
  { id: 16, name: 'Garlic Naan', category: 'Breads', price: 59, emoji: '🧄', veg: true, tag: 'Tandoor', desc: 'Naan topped with garlic and fresh coriander.', hue: 55 },
  { id: 17, name: 'Jeera Rice', category: 'Breads', price: 129, emoji: '🍚', veg: true, tag: 'Rice', desc: 'Basmati rice tempered with cumin and ghee.', hue: 60 },

  { id: 18, name: 'Masala Chai', category: 'Drinks', price: 30, emoji: '☕', veg: true, tag: 'Hot', desc: 'Strong tea brewed with milk, ginger and cardamom.', hue: 25 },
  { id: 19, name: 'Sweet Lassi', category: 'Drinks', price: 79, emoji: '🥛', veg: true, tag: 'Chilled', desc: 'Thick Punjabi-style yogurt drink.', hue: 200 },
  { id: 20, name: 'Filter Coffee', category: 'Drinks', price: 40, emoji: '☕', veg: true, tag: 'Hot', desc: 'South Indian decoction coffee with frothy milk.', hue: 22 },
  { id: 21, name: 'Masala Chaas', category: 'Drinks', price: 39, emoji: '🥤', veg: true, tag: 'Cooling', desc: 'Spiced buttermilk with roasted cumin, ginger and coriander.', hue: 140 },
];

/*
 * Real food photos (free to use: Unsplash / Pexels licences).
 * To use your OWN photos: put them in /public/images/ (e.g. public/images/biryani.jpg)
 * and change the URL to '/images/biryani.jpg'.
 */
const U = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;
const P = (id, ext = 'jpeg', w = 800) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.${ext}?auto=compress&cs=tinysrgb&w=${w}`;

const dishImages = {
  1: U('photo-1601050690597-df0568f70950'), // Samosa
  2: U('photo-1793093399980-78c115de8377'), // Paneer Tikka
  3: P(34636253), // Chicken 65
  4: P(33104648), // Onion Pakoda
  5: P(35287418), // Hyderabadi Chicken Biryani
  6: P(9609856), // Mutton Biryani
  7: P(7593267), // Veg Biryani
  8: P(35158690), // Butter Chicken
  9: P(11188417), // Paneer Butter Masala
  10: U('photo-1755090154817-58d9d36ec988'), // Dal Tadka
  11: P(29684985), // Andhra Chicken Curry
  12: U('photo-1668236543090-82eba5ee5976'), // Masala Dosa
  13: U('photo-1741376509047-66dae5df90f9'), // Idli Sambar
  14: P(37421009), // Medu Vada
  15: U('photo-1794336515860-c3584f85ded7'), // Butter Naan
  16: P(10337726), // Garlic Naan
  17: U('photo-1789991184293-224a84e41900'), // Jeera Rice
  18: P(20270270), // Masala Chai
  19: P(8917283), // Sweet Lassi
  20: P(38201891, 'png'), // Filter Coffee
  21: P(8489749), // Masala Chaas
};

export const menu = baseMenu.map((m) => ({ ...m, image: dishImages[m.id] }));

export const siteImages = {
  hero: P(9792458, 'jpeg', 1200), // Indian food spread
  about1: P(9346161, 'jpeg', 900), // Home cook making paratha
  about2: P(2802527, 'jpeg', 600), // Indian spices
  about3: P(36840077, 'jpeg', 600), // Roti in tandoor
};

export const testimonials = [
  { name: 'Priya S.', role: 'Orders every week', text: 'The Hyderabadi biryani tastes exactly like home. Perfect spice, perfect rice, every single time.', rating: 5 },
  { name: 'Rahul M.', role: 'Neighbour & regular', text: 'I walk over for masala dosa and filter coffee most mornings. Simple, fresh and so tasty.', rating: 5 },
  { name: 'Ananya K.', role: 'Office lunch orders', text: 'Butter chicken with garlic naan is our team favourite. Always hot and on time.', rating: 5 },
];

export const stats = [
  { value: '100%', label: 'Homemade' },
  { value: '4.9★', label: 'Rating' },
  { value: '30 min', label: 'Avg. delivery' },
  { value: 'Daily', label: 'Fresh masalas' },
];
