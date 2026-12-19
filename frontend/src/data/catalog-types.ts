export type RestaurantView = {
  id: string; name: string; category: string; address: string; distance: string;
  hours: string; tagline: string; description: string; image: string; rating: string; time: string;
}
export type FoodView = {
  id: string; restaurantId: string; name: string; shop: string; category: string;
  price: number; image: string; rating: string; time: string; description: string;
}
export type Catalog = { restaurants: RestaurantView[]; foods: FoodView[] }
