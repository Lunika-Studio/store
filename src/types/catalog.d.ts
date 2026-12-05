export interface Category { id: string; name: string; slug: string }
export interface CatalogProduct {
  id: string;
  name: string;
  slug: string;
  description: string;
  material: string;
  productionDays: number;
  priceFrom: number;
  imageUrl: string | null;
  availability: 'in_stock' | 'made_to_order' | 'sold_out';
}
export interface CatalogResponse {
  products: CatalogProduct[];
  categories: Category[];
  page: number;
  hasMore: boolean;
}
export interface CatalogFilters { search: string; category: string; page: number }
export interface CatalogPageProps {
  catalog: CatalogResponse | null
  error: string
  filters: CatalogFilters
}
