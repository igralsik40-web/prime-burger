import { createSlice } from '@reduxjs/toolkit'

// Слайс интерфейса: тема, язык и открыта ли корзина
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: 'light',
    language: 'RU',
    isCartOpen: false,
  },
  reducers: {
    // Переключает тему с светлой на тёмную и обратно
    toggleTheme: function (state) {
      if (state.theme === 'light') {
        state.theme = 'dark'
      } else {
        state.theme = 'light'
      }
    },
    // Меняет язык интерфейса на тот, который пришёл в действии
    setLanguage: function (state, action) {
      state.language = action.payload
    },
    // Открывает выдвижную панель корзины
    openCart: function (state) {
      state.isCartOpen = true
    },
    // Закрывает выдвижную панель корзины
    closeCart: function (state) {
      state.isCartOpen = false
    },
  },
})

// Готовые действия для переключения темы и языка
export const uiActions = uiSlice.actions

// Сам редьюсер, который подключается к хранилищу
export const uiReducer = uiSlice.reducer