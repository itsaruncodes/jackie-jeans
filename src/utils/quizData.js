// Heights 4'10" to 6'2"
export const HEIGHTS = [];
const heightInches = [];
for (let ft = 4; ft <= 6; ft++) {
  for (let inches = 0; inches <= 11; inches++) {
    const totalInches = ft * 12 + inches;
    if (totalInches >= 58 && totalInches <= 74) {
      heightInches.push(totalInches);
      HEIGHTS.push(`${ft}'${inches}"`);
    }
  }
}

// Waist 24"–52"
export const WAISTS = Array.from({ length: 29 }, (_, i) => `${24 + i}"`);

// Hips 32"–60"
export const HIPS = Array.from({ length: 29 }, (_, i) => `${32 + i}"`);

export const WAIST_FIT = ['Snug', 'Slightly relaxed', 'Relaxed'];
export const RISE = ['High rise', 'Mid rise', 'Low rise'];
export const THIGH_FIT = ['Fitted', 'Relaxed', 'Loose'];
export const FRUSTRATIONS = [
  'Waist gap',
  'Hip tightness',
  'Wrong length',
  'Thigh fit',
  'Rise',
  'Other',
];

export const BRANDS = [
  'Levi\'s', 'Wrangler', 'Lee', 'Zara', 'H&M', 'Gap',
  'Madewell', 'AGOLDE', 'Good American', 'Frame', 'Paige',
  '7 For All Mankind', 'True Religion', 'Citizens of Humanity',
  'Mother', 'Re/Done', 'Topshop', 'J.Crew', 'Everlane', 'Uniqlo',
];

export const SIZES = [
  '00', '0', '2', '4', '6', '8', '10', '12', '14', '16',
  '24', '25', '26', '27', '28', '29', '30', '31', '32', '33', '34', '36',
  'XS', 'S', 'M', 'L', 'XL',
];

export const REDIRECT_URL = 'https://jackie-jeans.vercel.app/';
