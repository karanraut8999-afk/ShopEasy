# ShopEasy Entity Relationship Diagram

```mermaid
erDiagram
  USER ||--o| CART : owns
  USER ||--o{ SESSION : has
  USER ||--o{ ADDRESS : has
  USER ||--o{ ORDER : places
  USER ||--o{ WISHLIST_ITEM : saves
  USER ||--o{ REVIEW : writes
  CATEGORY ||--o{ PRODUCT : contains
  PRODUCT ||--o{ PRODUCT_VARIANT : has
  PRODUCT ||--o{ REVIEW : receives
  PRODUCT ||--o{ WISHLIST_ITEM : appears_in
  CART ||--o{ CART_ITEM : contains
  PRODUCT_VARIANT ||--o{ CART_ITEM : selected_as
  ORDER ||--o{ ORDER_ITEM : contains
```
