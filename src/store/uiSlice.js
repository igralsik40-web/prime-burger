import { createSlice } from '@reduxjs/toolkit'

// Ключи localStorage для жёсткого сохранения темы и языка при перезагрузке (F5)
const THEME_KEY = 'prime_burger_theme'
const LANGUAGE_KEY = 'prime_burger_lang'
const ADMIN_THEME_KEY = 'prime_burger_admin_theme'

// Функция читает сохранённую тему из localStorage:
// при первом запуске возвращает светлую тему
function loadTheme() {
  const saved = localStorage.getItem(THEME_KEY)

  if (saved === 'dark' || saved === 'light') {
    return saved
  }

  return 'light'
}

// Функция читает сохранённую тему админ-панели из localStorage:
// она независима от темы сайта, при первом запуске — светлая
function loadAdminTheme() {
  const saved = localStorage.getItem(ADMIN_THEME_KEY)

  if (saved === 'dark' || saved === 'light') {
    return saved
  }

  return 'light'
}

// Функция читает сохранённый язык из localStorage:
// при первом запуске возвращает русский
function loadLanguage() {
  const saved = localStorage.getItem(LANGUAGE_KEY)

  if (saved === 'KG' || saved === 'RU' || saved === 'EN') {
    return saved
  }

  return 'RU'
}

// Слайс интерфейса: тема, язык и открыта ли корзина
const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    theme: loadTheme(),
    adminTheme: loadAdminTheme(),
    language: loadLanguage(),
    isCartOpen: false,
  },
  reducers: {
    // Переключает тему сайта с светлой на тёмную и обратно,
    // сразу сохраняя выбор в localStorage
    toggleTheme: function (state) {
      if (state.theme === 'light') {
        state.theme = 'dark'
      } else {
        state.theme = 'light'
      }

      localStorage.setItem(THEME_KEY, state.theme)
    },
    // Переключает тему админ-панели независимо от темы сайта
    toggleAdminTheme: function (state) {
      if (state.adminTheme === 'light') {
        state.adminTheme = 'dark'
      } else {
        state.adminTheme = 'light'
      }

      localStorage.setItem(ADMIN_THEME_KEY, state.adminTheme)
    },
    // Меняет язык интерфейса и сразу сохраняет его в localStorage
    setLanguage: function (state, action) {
      state.language = action.payload
      localStorage.setItem(LANGUAGE_KEY, state.language)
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