import { configureStore } from '@reduxjs/toolkit'
import { uiReducer } from './uiSlice'
import { cartReducer } from './cartSlice'
import { favoritesReducer } from './favoritesSlice'
import { productsReducer } from './productsSlice'
import { authReducer } from './authSlice'

// Общее хранилище Redux, в котором лежат все слайсы проекта
export const store = configureStore({
  reducer: {
    ui: uiReducer,
    cart: cartReducer,
    favorites: favoritesReducer,
    products: productsReducer,
    auth: authReducer,
  },
})