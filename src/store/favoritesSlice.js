import { createSlice } from '@reduxjs/toolkit'

// Функция читает список избранных id из localStorage
function loadFavorites() {
  const saved = localStorage.getItem('primeBurgerFavorites')
  if (saved === null) {
    return []
  }

  try {
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) {
      return parsed
    }
    return []
  } catch {
    return []
  }
}

// Функция сохраняет список избранных id в localStorage
function saveFavorites(items) {
  localStorage.setItem('primeBurgerFavorites', JSON.stringify(items))
}

// Слайс избранного: хранит id блюд, которые отмечены сердечком
const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: {
    items: loadFavorites(),
  },
  reducers: {
    // Добавляет блюдо в избранное или убирает его оттуда
    toggleFavorite: function (state, action) {
      const id = action.payload

      if (state.items.includes(id)) {
        state.items = state.items.filter(function (itemId) {
          return itemId !== id
        })
      } else {
        state.items.push(id)
      }

      saveFavorites(state.items)
    },

    // Убирает блюдо из избранного по id
    removeFavorite: function (state, action) {
      const id = action.payload
      state.items = state.items.filter(function (itemId) {
        return itemId !== id
      })
      saveFavorites(state.items)
    },
  },
})

// Готовые действия избранного
export const favoritesActions = favoritesSlice.actions

// Сам редьюсер избранного для хранилища
export const favoritesReducer = favoritesSlice.reducer