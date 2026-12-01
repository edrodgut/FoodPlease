import type { Catalog } from './catalog-types'
// Fixtures ilustrativos, derivados de los productos del mockup. No son registros de Figma Cloud.
export const catalog: Catalog = {
  "restaurants": [
    {
      "id": "r1",
      "name": "Burger Theory",
      "category": "Hamburguesas",
      "address": "Providencia, Santiago · Dirección ilustrativa",
      "distance": "1,2 km",
      "hours": "12:00–22:00",
      "tagline": "Especialidad de la casa",
      "description": "Local ficticio para recorrer el mockup de FoodPlease.",
      "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85",
      "rating": "4.9",
      "time": "15–25"
    },
    {
      "id": "r2",
      "name": "Little Italy",
      "category": "Pizza",
      "address": "Providencia, Santiago · Dirección ilustrativa",
      "distance": "1,2 km",
      "hours": "12:00–22:00",
      "tagline": "Especialidad de la casa",
      "description": "Local ficticio para recorrer el mockup de FoodPlease.",
      "image": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=85",
      "rating": "4.8",
      "time": "20–30"
    },
    {
      "id": "r3",
      "name": "Green Kitchen",
      "category": "Sano",
      "address": "Providencia, Santiago · Dirección ilustrativa",
      "distance": "1,2 km",
      "hours": "12:00–22:00",
      "tagline": "Especialidad de la casa",
      "description": "Local ficticio para recorrer el mockup de FoodPlease.",
      "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85",
      "rating": "4.9",
      "time": "15–20"
    },
    {
      "id": "r4",
      "name": "Maki & Co.",
      "category": "Sushi",
      "address": "Providencia, Santiago · Dirección ilustrativa",
      "distance": "1,2 km",
      "hours": "12:00–22:00",
      "tagline": "Especialidad de la casa",
      "description": "Local ficticio para recorrer el mockup de FoodPlease.",
      "image": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=85",
      "rating": "4.8",
      "time": "25–35"
    }
  ],
  "foods": [
    {
      "id": "p1",
      "name": "Hamburguesa clásica con queso",
      "shop": "Burger Theory",
      "category": "Hamburguesas",
      "price": 8990,
      "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=85",
      "rating": "4.9",
      "time": "15–25",
      "description": "Un clásico irresistible. Carne a la parrilla, cheddar fundido, lechuga crujiente, tomate y nuestra salsa especial en pan brioche tostado.",
      "restaurantId": "r1"
    },
    {
      "id": "p2",
      "name": "Pizza margarita con burrata",
      "shop": "Little Italy",
      "category": "Pizza",
      "price": 12990,
      "image": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=85",
      "rating": "4.8",
      "time": "20–30",
      "description": "Masa de fermentación lenta, tomates San Marzano, burrata cremosa y albahaca fresca. Un pedacito de Italia recién salido del horno.",
      "restaurantId": "r2"
    },
    {
      "id": "p3",
      "name": "Bowl verde de la casa",
      "shop": "Green Kitchen",
      "category": "Sano",
      "price": 9990,
      "image": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=85",
      "rating": "4.9",
      "time": "15–20",
      "description": "Una mezcla de hojas de temporada, verduras crujientes, cereales y aguacate cremoso, con nuestro aderezo de hierbas frescas.",
      "restaurantId": "r3"
    },
    {
      "id": "p4",
      "name": "Selección de sushi de salmón",
      "shop": "Maki & Co.",
      "category": "Sushi",
      "price": 15990,
      "image": "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=800&q=85",
      "rating": "4.8",
      "time": "25–35",
      "description": "Salmón fresco, arroz de sushi en su punto y alga nori crujiente. Una selección artesanal con jengibre, wasabi y salsa de soja.",
      "restaurantId": "r4"
    }
  ]
}
