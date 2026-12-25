// Prices are placeholders (INR).
export const JUICES = [
  { id: 'orange', family: 'Citrus', size: '300 ml', ingredients: ['Valencia orange','Orange pulp'], name: 'Fresh Orange Juice', desc: 'Sun-ripened oranges, pressed bright and pulpy.', price: 149, color: '#ff8a00', tint: '#ffe3bd', fruit: ['orange', 'orangeSlice'] },
  { id: 'mango', family: 'Tropical', size: '300 ml', ingredients: ['Alphonso mango','Filtered water','Lime'], name: 'Alphonso Mango Juice', desc: 'Velvet-smooth king of mangoes in every sip.', price: 199, color: '#ffb400', tint: '#fff0b8', fruit: ['mango', 'leaf'] },
  { id: 'berry', family: 'Berry', size: '300 ml', ingredients: ['Strawberry','Apple','Mint'], name: 'Strawberry Delight', desc: 'Plump berries with a jammy, floral finish.', price: 189, color: '#e3263c', tint: '#ffd5da', fruit: ['strawberry', 'leaf'] },
  { id: 'detox', family: 'Green', size: '300 ml', ingredients: ['Cucumber','Green apple','Kiwi','Mint','Lime'], name: 'Green Detox', desc: 'Cucumber, lime and mint. Crisp and clean.', price: 179, color: '#78b62c', tint: '#e2f4c4', fruit: ['lime', 'cucumber'] },
  { id: 'pine', family: 'Tropical', size: '300 ml', ingredients: ['Pineapple','Lime','Ginger'], name: 'Pineapple Paradise', desc: 'Golden, tangy and unmistakably tropical.', price: 169, color: '#f6c417', tint: '#fff3c2', fruit: ['pineapple', 'limeSlice'] },
  { id: 'melon', family: 'Berry', size: '300 ml', ingredients: ['Watermelon','Lime','Basil'], name: 'Watermelon Fresh', desc: 'Cool, light and summer-sweet.', price: 139, color: '#f4475c', tint: '#ffdbd6', fruit: ['watermelon', 'leaf'] },
];

// Drop real footage here (e.g. '/video/pour.mp4' in /public) to replace a drawn scene.
export const FLAVOURS = [
  { id: 'orange', name: 'Orange', line: 'SUNSHINE IN EVERY SIP.', desc: 'Bright, pulpy and pressed from sun-ripened oranges.', color: '#ff8a00', from: '#fff0d2', to: '#ffab3d', fruit: ['orange', 'orangeSlice'] },
  { id: 'mango', name: 'Mango', line: 'TASTE THE TROPICS.', desc: 'Alphonso richness, golden and velvet smooth.', color: '#ffbe00', from: '#fff8cc', to: '#ffd23c', fruit: ['mango', 'mangoCube'] },
  { id: 'berry', name: 'Strawberry', line: 'SWEETNESS, NATURALLY.', desc: 'Ripe berries with a jammy, floral finish.', color: '#e3263c', from: '#ffdfe4', to: '#ff6b7d', fruit: ['strawberry', 'strawberry'] },
  { id: 'detox', name: 'Green Detox', line: 'REFRESH YOUR ENERGY.', desc: 'Kiwi, green apple, cucumber and cool mint.', color: '#74bc22', from: '#f2fbd8', to: '#a8dc4c', fruit: ['kiwi', 'greenApple', 'cucumber', 'mint'] },
];

export const MEDIA = { hero: null, fruit: null, blend: null, finale: null }; // fruit and blend clips are scrubbed by scroll
