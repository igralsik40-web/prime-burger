import { createSlice } from '@reduxjs/toolkit'

// Функция читает текущего пользователя из localStorage
function loadUser() {
  const saved = localStorage.getItem('primeBurgerUser')
  if (saved === null) {
    return null
  }

  try {
    return JSON.parse(saved)
  } catch {
    return null
  }
}

// Функция читает список зарегистрированных пользователей из localStorage
function loadUsers() {
  const saved = localStorage.getItem('primeBurgerUsers')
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

// Функция читает историю заказов из localStorage
function loadOrders() {
  const saved = localStorage.getItem('primeBurgerOrders')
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

// Функция сохраняет текущего пользователя в localStorage
function saveUser(user) {
  if (user === null) {
    localStorage.removeItem('primeBurgerUser')
  } else {
    localStorage.setItem('primeBurgerUser', JSON.stringify(user))
  }
}

// Функция сохраняет список пользователей в localStorage
function saveUsers(users) {
  localStorage.setItem('primeBurgerUsers', JSON.stringify(users))
}

// Функция сохраняет историю заказов в localStorage
function saveOrders(orders) {
  localStorage.setItem('primeBurgerOrders', JSON.stringify(orders))
}

// Слайс авторизации: пользователь, список пользователей и история заказов
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: loadUser(),
    users: loadUsers(),
    orders: loadOrders(),
  },
  reducers: {
    // Регистрирует нового пользователя и сразу входит под ним
    register: function (state, action) {
      const newUser = action.payload
      state.users.push(newUser)
      state.user = { email: newUser.email, name: newUser.name }
      saveUsers(state.users)
      saveUser(state.user)
    },

    // Входит в аккаунт под переданным пользователем
    login: function (state, action) {
      state.user = action.payload
      saveUser(state.user)
    },

    // Выходит из аккаунта
    logout: function (state) {
      state.user = null
      saveUser(null)
    },

    // Добавляет новый заказ в историю
    addOrder: function (state, action) {
      state.orders.unshift(action.payload)
      saveOrders(state.orders)
    },
  },
})

// Готовые действия авторизации
export const authActions = authSlice.actions

// Сам редьюсер авторизации для хранилища
export const authReducer = authSlice.reducer