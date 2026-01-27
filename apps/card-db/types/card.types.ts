
export interface Card {
  id: number;
  name: string;
  type: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  archetype?: string;
  card_images: CardImage[];
  card_prices: CardPrice[];
  linkval?: number;
  scale?: number;
  frameType?: string;
}

export interface CardImage {
  id: number;
  image_url: string;
  image_url_small: string;
}

export interface CardPrice {
  cardmarket_price: string;
  tcgplayer_price: string;
  ebay_price: string;
  amazon_price: string;
}

export interface CardFilters {
  type?: string;
  attribute?: string;
  race?: string;
  level?: number;
  atkMin?: number;
  atkMax?: number;
  defMin?: number;
  defMax?: number;
  archetype?: string;
}

export interface CardSearchParams {
  query: string;
  filters: CardFilters;
  sortBy: 'name' | 'atk' | 'def' | 'level';
  sortOrder: 'asc' | 'desc';
}
