export const AVAILABLE_TEAMS = [
  'Real Madrid',
  'Barcelona',
  'Atlético de Madrid',
  'Sevilla',
  'Real Sociedad',
  'Valencia',
  'Betis',
  'Athletic Club',
  'Villarreal',
  'Celta',
  'Osasuna',
  'Mallorca',
  'Getafe',
  'Alavés',
  'Granada',
  'Las Palmas',
  'Espanyol',
  'Leganés',
  'Rayo Vallecano',
  'Valladolid'
];

export interface StadiumLocation {
  name: string;
  lat: number;
  lng: number;
}

export const AVAILABLE_STADIUMS: StadiumLocation[] = [
  { name: 'Santiago Bernabéu', lat: 40.4531, lng: -3.6883 },
  { name: 'Spotify Camp Nou', lat: 41.3809, lng: 2.1228 },
  { name: 'Metropolitano', lat: 40.4362, lng: -3.5995 },
  { name: 'Ramón Sánchez-Pizjuán', lat: 37.383, lng: -5.9702 },
  { name: 'Reale Arena', lat: 43.3033, lng: -1.973 },
  { name: 'Mestalla', lat: 39.4747, lng: -0.3582 },
  { name: 'Benito Villamarín', lat: 37.3565, lng: -5.9819 },
  { name: 'San Mamés', lat: 43.2641, lng: -2.9495 },
  { name: 'Cerámica', lat: 39.944, lng: -0.1031 },
  { name: 'Balaídos', lat: 42.2118, lng: -8.7399 },
  { name: 'El Sadar', lat: 42.796, lng: -1.6364 },
  { name: 'Son Moix', lat: 39.5898, lng: 2.6261 },
  { name: 'Coliseum Alfonso Pérez', lat: 40.325, lng: -3.7145 },
  { name: 'Mendizorroza', lat: 42.8465, lng: -2.6865 },
  { name: 'Los Cármenes', lat: 37.1526, lng: -3.5951 },
  { name: 'Gran Canaria', lat: 28.1036, lng: -15.4567 },
  { name: 'RCDE Stadium', lat: 41.3473, lng: 2.0753 },
  { name: 'Butarque', lat: 40.3406, lng: -3.7588 },
  { name: 'Vallecas', lat: 40.391, lng: -3.658 },
  { name: 'Zorrilla', lat: 41.6446, lng: -4.7619 }
];

export const AVAILABLE_CITIES = [
  'Madrid',
  'Barcelona',
  'Seville',
  'Valencia',
  'Bilbao',
  'Villarreal',
  'Vigo',
  'Pamplona',
  'Palma',
  'Getafe',
  'Vitoria-Gasteiz',
  'Granada',
  'Las Palmas',
  'Cornellà de Llobregat',
  'Leganés',
  'Rayo Vallecano',
  'Valladolid'
];
