import { createSlice } from '@reduxjs/toolkit'

// Ключ, под которым корзина хранится в localStorage браузера
const CART_STORAGE_KEY = 'prime_burger_cart'

// Загружает сохранённую корзину из localStorage.
// Если данных нет или они повреждены, возвращает пустой массив
function loadCartFromStorage() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || []

    // Защита от битых данных: корзина обязана быть массивом
    if (Array.isArray(savedCart) === true) {
      return savedCart
    }

    return []
  } catch (error) {
    return []
  }
}

// Сохраняет текущий массив товаров корзины в localStorage
function saveCartToStorage(items) {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    // Если localStorage недоступен, корзина всё равно работает в текущей сессии
  }
}

// Пересчитывает общее количество товаров и общую стоимость в состоянии корзины
function recalculateTotals(state) {
  let totalCount = 0
  let totalPrice = 0

  for (let i = 0; i < state.items.length; i++) {
    totalCount = totalCount + state.items[i].count
    totalPrice = totalPrice + state.items[i].price * state.items[i].count
  }

  state.totalCount = totalCount
  state.totalPrice = totalPrice
}

// Создаёт начальное состояние корзины: загружает товары из localStorage
// и сразу пересчитывает общую сумму и количество
function createInitialCartState() {
  const state = {
    items: loadCartFromStorage(),
    totalCount: 0,
    totalPrice: 0,
  }

  recalculateTotals(state)

  return state
}

// Слайс корзины: хранит массив товаров и считает их количество.
// Корзина сохраняется в localStorage, поэтому не исчезает после перезагрузки страницы
const cartSlice = createSlice({
  name: 'cart',
  initialState: createInitialCartState(),
  reducers: {
    // Добавляет товар в корзину, а если он уже есть - увеличивает количество
    addItem: function (state, action) {
      const newProduct = action.payload
      let foundItem = null

      // Ищем такой же товар в корзине по id
      for (let i = 0; i < state.items.length; i++) {
        if (state.items[i].id === newProduct.id) {
          foundItem = state.items[i]
        }
      }

      if (foundItem === null) {
        // Такого товара ещё нет, кладём его с количеством 1
        state.items.push({
          id: newProduct.id,
          title: newProduct.title,
          price: newProduct.price,
          image: newProduct.image,
          fallback: newProduct.fallback,
          count: 1,
        })
      } else {
        // Товар уже в корзине, просто добавляем одну штуку
        foundItem.count = foundItem.count + 1
      }

      // Пересчитываем сумму и количество, сохраняем корзину в localStorage
      recalculateTotals(state)
      saveCartToStorage(state.items)
    },

    // Увеличивает количество товара на одну штуку
    increaseCount: function (state, action) {
      const productId = action.payload

      // Ищем товар и увеличиваем его количество
      for (let i = 0; i < state.items.length; i++) {
        if (state.items[i].id === productId) {
          state.items[i].count = state.items[i].count + 1
        }
      }

      // Пересчитываем сумму и количество, сохраняем корзину в localStorage
      recalculateTotals(state)
      saveCartToStorage(state.items)
    },

    // Полностью убирает товар из корзины по его id
    removeItem: function (state, action) {
      const productId = action.payload
      const newList = []

      // Собираем новый массив без нужного товара
      for (let i = 0; i < state.items.length; i++) {
        if (state.items[i].id !== productId) {
          newList.push(state.items[i])
        }
      }

      state.items = newList

      // Пересчитываем сумму и количество, сохраняем корзину в localStorage
      recalculateTotals(state)
      saveCartToStorage(state.items)
    },

    // Уменьшает количество товара на одну штуку
    decreaseCount: function (state, action) {
      const productId = action.payload

      // Ищем товар и уменьшаем его количество
      for (let i = 0; i < state.items.length; i++) {
        if (state.items[i].id === productId) {
          if (state.items[i].count > 1) {
            state.items[i].count = state.items[i].count - 1
          }
        }
      }

      // Пересчитываем сумму и количество, сохраняем корзину в localStorage
      recalculateTotals(state)
      saveCartToStorage(state.items)
    },

    // Полностью очищает корзину
    clearCart: function (state) {
      state.items = []

      // Пересчитываем сумму и количество, сохраняем корзину в localStorage
      recalculateTotals(state)
      saveCartToStorage(state.items)
    },
  },
})

// Готовые действия корзины
export const cartActions = cartSlice.actions

// Сам редьюсер корзины для подключения к хранилищу
export const cartReducer = cartSlice.reducer