import type { Product } from './site';

interface Photo { src: string; credit?: { title: string; author: string; license: string; url: string } }

const pexels = (title: string, author: string, id: number) => ({ title, author, license: 'Pexels License', url: `https://www.pexels.com/photo/${id}/` });
const commons = (title: string, author: string, license: string) => ({ title, author, license, url: `https://commons.wikimedia.org/wiki/File:${title.replace(/ /g, '_')}` });

/**
 * Photos for dishes that have none in the database, keyed by product id.
 * A photo uploaded in the admin panel always wins over these.
 */
export const DISH_PHOTOS: Record<string, Photo> = {
  '89f514db-46b7-4680-b1a7-d97f98dd98d3': { src: '/food/akara.webp', credit: pexels('Crispy Fried Akara on a Plate', 'Ada Mbita', 34943603) },
  '12eb2f9f-bd48-4fab-a15a-3c2bde98fccd': { src: '/food/egusi.webp', credit: pexels('Spicy Nigerian Egusi Soup in Red Bowl', 'Tim Yisa', 35490114) },
  '1e121551-87c5-4ea4-b713-a6e91106b3cb': { src: '/food/ewedu.webp', credit: pexels('Delicious African Dish Served in Leaf-Shaped Bowl', 'Tochukwu Ekeh', 37648014) },
  'd45cec35-9351-4e98-913f-d91fbc43c98b': { src: '/food/grilled-fish.webp', credit: pexels('Grilled Whole Fish with Vegetables on Ceramic Platter', 'Alexander Afanasyev', 28446446) },
  '99a58821-c9ff-49b6-99a8-83d83869c287': { src: '/food/salad.webp', credit: pexels('Bowl of Vegetable Salad', 'Cats Coming', 406152) },
  'b151eb00-a865-4fe7-a14c-fc06feba0c78': { src: '/food/bitterleaf.webp', credit: commons('Bitterleaf soup ( Nigerian cuisine).jpg', 'Beendy234', 'CC BY-SA 4.0') },
  'a9cdd727-464c-41da-b515-befb567d653a': { src: '/food/efo-riro.webp', credit: commons('Efo riro.jpg', 'Bukky658', 'CC BY-SA 4.0') },
  '43d2fb63-911d-4f25-ba22-bd1d6ef78abc': { src: '/food/assorted-meat.webp', credit: commons('Garnished Assorted Meat.jpg', 'secretlondon123', 'CC BY-SA 2.0') },
  'eba20f6f-c629-456a-aa4a-371d3604b7fe': { src: '/food/peppered-fish.webp', credit: commons('Grilled tilapia with banku.jpg', 'sshreeves', 'CC BY 2.0') },
  'fa41aa8d-4287-4f84-aa53-5d1625501bb5': { src: '/food/moimoi.webp', credit: commons('Moi moi with fresh fish and boiled egg.jpg', 'Bukky658', 'CC BY-SA 4.0') },
  'c1e942f2-fe8a-4da2-93ad-8683a55f6a68': { src: '/food/yam-egg.webp', credit: commons('Boiled yam with egg stew.jpg', 'Edithobayaa1', 'CC BY-SA 4.0') },
  'c743304f-9898-486c-b787-c9aa3e2a8ee7': { src: '/food/bbq-chicken.webp', credit: { title: 'Grilling (8/365)', author: 'LifeSupercharger', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/8047705@N02/5338164338' } },
  '18c710de-b6b3-4023-820d-c2c64aad6394': { src: '/food/pork-ribs.webp', credit: { title: 'These are Ribs!', author: 'akpoff', license: 'CC BY 2.0', url: 'https://www.flickr.com/photos/27047834@N02/3564394645' } },
  // From RSGrills' own gallery
  '4d3a9fca-8c47-40b4-9af7-e105328f6675': { src: '/food/tray-small.webp' },
  '054ca859-e72b-44db-9fcf-22bc065d771b': { src: '/food/tray-medium.webp' },
  '7a96183b-d327-4cbd-b3cf-37c8e2595527': { src: '/food/tray-large.webp' },
};

export const dishImage = (p: Product): string | null => p.image_urls?.[0] || DISH_PHOTOS[p.id]?.src || null;
