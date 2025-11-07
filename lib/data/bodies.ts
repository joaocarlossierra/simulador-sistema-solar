import type { Locale } from '@/lib/i18n/I18nTypes';

export type Body = {
  id: string;
  name: Record<Locale, string>;
  type: 'star' | 'planet' | 'moon';
  parentId?: string;
  meanDistanceKm?: number; // distance to parent body (mean)
  radiusKm: number;
  massKg: number;
  color?: number;
  textureUrl?: string;
};

export const bodies: Body[] = [
  {
    id: 'sun',
    name: {
      'pt-BR': 'Sol',
      'pt-PT': 'Sol',
      'en-US': 'Sun',
      'en-GB': 'Sun',
      'es-ES': 'Sol',
      'es-MX': 'Sol',
      'es-UY': 'Sol',
    },
    type: 'star',
    radiusKm: 696_340,
    massKg: 1.9885e30,
    color: 0xffcc66,
  },
  {
    id: 'mercury',
    parentId: 'sun',
    name: {
      'pt-BR': 'Mercúrio',
      'pt-PT': 'Mercúrio',
      'en-US': 'Mercury',
      'en-GB': 'Mercury',
      'es-ES': 'Mercurio',
      'es-MX': 'Mercurio',
      'es-UY': 'Mercurio',
    },
    type: 'planet',
    meanDistanceKm: 57_910_000,
    radiusKm: 2_440,
    massKg: 3.3011e23,
    color: 0xaaaaaa,
  },
  {
    id: 'venus',
    parentId: 'sun',
    name: {
      'pt-BR': 'Vênus',
      'pt-PT': 'Vénus',
      'en-US': 'Venus',
      'en-GB': 'Venus',
      'es-ES': 'Venus',
      'es-MX': 'Venus',
      'es-UY': 'Venus',
    },
    type: 'planet',
    meanDistanceKm: 108_200_000,
    radiusKm: 6_052,
    massKg: 4.8675e24,
    color: 0xffcc99,
  },
  {
    id: 'earth',
    parentId: 'sun',
    name: {
      'pt-BR': 'Terra',
      'pt-PT': 'Terra',
      'en-US': 'Earth',
      'en-GB': 'Earth',
      'es-ES': 'Tierra',
      'es-MX': 'Tierra',
      'es-UY': 'Tierra',
    },
    type: 'planet',
    meanDistanceKm: 149_600_000,
    radiusKm: 6_371,
    massKg: 5.97237e24,
    color: 0x3399ff,
  },
  {
    id: 'moon',
    parentId: 'earth',
    name: {
      'pt-BR': 'Lua',
      'pt-PT': 'Lua',
      'en-US': 'Moon',
      'en-GB': 'Moon',
      'es-ES': 'Luna',
      'es-MX': 'Luna',
      'es-UY': 'Luna',
    },
    type: 'moon',
    meanDistanceKm: 384_400,
    radiusKm: 1_737,
    massKg: 7.342e22,
    color: 0xdddddd,
  },
  {
    id: 'mars',
    parentId: 'sun',
    name: {
      'pt-BR': 'Marte',
      'pt-PT': 'Marte',
      'en-US': 'Mars',
      'en-GB': 'Mars',
      'es-ES': 'Marte',
      'es-MX': 'Marte',
      'es-UY': 'Marte',
    },
    type: 'planet',
    meanDistanceKm: 227_900_000,
    radiusKm: 3_389,
    massKg: 6.4171e23,
    color: 0xff6633,
  },
  {
    id: 'jupiter',
    parentId: 'sun',
    name: {
      'pt-BR': 'Júpiter',
      'pt-PT': 'Júpiter',
      'en-US': 'Jupiter',
      'en-GB': 'Jupiter',
      'es-ES': 'Júpiter',
      'es-MX': 'Júpiter',
      'es-UY': 'Júpiter',
    },
    type: 'planet',
    meanDistanceKm: 778_500_000,
    radiusKm: 69_911,
    massKg: 1.8982e27,
    color: 0xffcc66,
    textureUrl: 'https://www.solarsystemscope.com/textures/download/2k_jupiter.jpg',
  },
  {
    id: 'europa',
    parentId: 'jupiter',
    name: {
      'pt-BR': 'Europa',
      'pt-PT': 'Europa',
      'en-US': 'Europa',
      'en-GB': 'Europa',
      'es-ES': 'Europa',
      'es-MX': 'Europa',
      'es-UY': 'Europa',
    },
    type: 'moon',
    meanDistanceKm: 670_900,
    radiusKm: 1_561,
    massKg: 4.7998e22,
    color: 0xbbddff,
  },
  {
    id: 'saturn',
    parentId: 'sun',
    name: {
      'pt-BR': 'Saturno',
      'pt-PT': 'Saturno',
      'en-US': 'Saturn',
      'en-GB': 'Saturn',
      'es-ES': 'Saturno',
      'es-MX': 'Saturno',
      'es-UY': 'Saturno',
    },
    type: 'planet',
    meanDistanceKm: 1_433_000_000,
    radiusKm: 58_232,
    massKg: 5.6834e26,
    color: 0xffe0a3,
  },
  {
    id: 'titan',
    parentId: 'saturn',
    name: {
      'pt-BR': 'Titã',
      'pt-PT': 'Titã',
      'en-US': 'Titan',
      'en-GB': 'Titan',
      'es-ES': 'Titán',
      'es-MX': 'Titán',
      'es-UY': 'Titán',
    },
    type: 'moon',
    meanDistanceKm: 1_221_870,
    radiusKm: 2_575,
    massKg: 1.3452e23,
    color: 0xffd285,
  },
  {
    id: 'uranus',
    parentId: 'sun',
    name: {
      'pt-BR': 'Urano',
      'pt-PT': 'Urano',
      'en-US': 'Uranus',
      'en-GB': 'Uranus',
      'es-ES': 'Urano',
      'es-MX': 'Urano',
      'es-UY': 'Urano',
    },
    type: 'planet',
    meanDistanceKm: 2_877_000_000,
    radiusKm: 25_362,
    massKg: 8.681e25,
    color: 0x99e6ff,
  },
  {
    id: 'neptune',
    parentId: 'sun',
    name: {
      'pt-BR': 'Netuno',
      'pt-PT': 'Neptuno',
      'en-US': 'Neptune',
      'en-GB': 'Neptune',
      'es-ES': 'Neptuno',
      'es-MX': 'Neptuno',
      'es-UY': 'Neptuno',
    },
    type: 'planet',
    meanDistanceKm: 4_503_000_000,
    radiusKm: 24_622,
    massKg: 1.02413e26,
    color: 0x6699ff,
  },
];

export function getBodyById(id: string): Body | undefined {
  return bodies.find((b) => b.id === id);
}

export function getChildrenOf(parentId: string): Body[] {
  return bodies.filter((b) => b.parentId === parentId);
}
