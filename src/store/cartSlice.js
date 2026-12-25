import { createSlice } from '@reduxjs/toolkit'

// Слайс корзины: хранит массив товаров и считает их количество
const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
  },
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
    },

    // Полностью очищает корзину
    clearCart: function (state) {
      state.items = []
    },
  },
})

// Готовые действия корзины
export const cartActions = cartSlice.actions

// Функция считает общее количество товаров в корзине
export function selectTotalCount(items) {
  let result = 0

  for (let i = 0; i < items.length; i++) {
    result = result + items[i].count
  }

  return result
}

// Функция считает общую стоимость заказа в корзине
export function selectTotalPrice(items) {
  let result = 0

  for (let i = 0; i < items.length; i++) {
    result = result + items[i].price * items[i].count
  }

  return result
}

// Сам редьюсер корзины для подключения к хранилищу
export const cartReducer = cartSlice.reducer