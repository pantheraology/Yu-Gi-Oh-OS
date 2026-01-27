
export interface CardImage {
  id: number;
  image_url: string;
  image_url_small: string;
}

export interface CardSet {
  set_name: string;
  set_code: string;
  set_rarity: string;
  set_rarity_code: string;
  set_price: string;
}

export interface CardPrice {
  cardmarket_price: string;
  tcgplayer_price: string;
  ebay_price: string;
  amazon_price: string;
  coolstuffinc_price?: string;
}

export interface Card {
  id: number;
  name: string;
  type: string;
  frameType: string;
  desc: string;
  atk?: number;
  def?: number;
  level?: number;
  race: string;
  attribute?: string;
  card_images: CardImage[];
  card_sets?: CardSet[];
  card_prices?: CardPrice[];
  archetype?: string;
  linkval?: number;
  linkmarkers?: string[];
  scale?: number;
}

export interface Deck {
  id: string;
  name: string;
  main: Card[];
  extra: Card[];
  side: Card[];
}

export interface PaginatedResponse {
  data: Card[];
  meta: {
    current_rows: number;
    total_rows: number;
    rows_remaining: number;
    total_pages: number;
    pages_remaining: number;
    next_page?: string;
    next_page_offset?: number;
  }
}

export type DeckSection = 'main' | 'extra' | 'side';

export interface SearchFilters {
  type?: string;
  attribute?: string;
  race?: string;
  frameType?: string;
  level?: string;
}
