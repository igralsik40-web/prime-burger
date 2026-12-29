import { createSlice } from '@reduxjs/toolkit'
import { burgersData } from '../data/burgersData'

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

// Функция собирает демо-заказ из блюд каталога
function createDemoOrder(daysAgo, customerName, phone, email, method, itemsSpec, status) {
  const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000)

  const items = itemsSpec.map(function (spec) {
    const burger = burgersData.find(function (item) {
      return item.id === spec.id
    })

    return {
      id: burger.id,
      title: burger.name.RU,
      price: burger.price,
      image: burger.image,
      fallback: burger.fallback,
      count: spec.count,
    }
  })

  const total = items.reduce(function (sum, item) {
    return sum + item.price * item.count
  }, 0)

  return {
    id: createdAt.getTime(),
    email: email,
    customerName: customerName,
    phone: phone,
    method: method,
    date: '',
    time: '',
    items: items,
    total: total,
    createdAt: createdAt.toLocaleString(),
    status: status,
  }
}

// Демо-заказы за последние месяцы: нужны для наглядности в админ-панели
// и для настоящей аналитики на дашборде
const demoOrders = [
  createDemoOrder(95, 'Айпери Сакырова', '+996 555 211 201', 'aiperi.s@mail.ru', 'delivery', [{ id: 1, count: 2 }, { id: 12, count: 1 }], 'done'),
  createDemoOrder(70, 'Бекзат Турдуев', '+996 701 334 422', 'bekzat.t@example.com', 'booking', [{ id: 3, count: 4 }, { id: 15, count: 2 }], 'done'),
  createDemoOrder(45, 'Гулнара Калыкова', '+996 777 508 119', 'gulnara.k@example.com', 'delivery', [{ id: 5, count: 1 }, { id: 18, count: 2 }, { id: 20, count: 1 }], 'done'),
  createDemoOrder(20, 'Эрлан Асанов', '+996 555 902 731', 'erlan.a@example.kg', 'delivery', [{ id: 2, count: 2 }, { id: 13, count: 1 }], 'cooking'),
  createDemoOrder(7, 'Амиля Джолдошева', '+996 700 415 668', 'amilya.d@example.kg', 'booking', [{ id: 8, count: 3 }, { id: 16, count: 2 }, { id: 21, count: 1 }], 'delivery'),
  createDemoOrder(2, 'Бекзат Турдуев', '+996 701 334 422', 'bekzat.t@example.com', 'delivery', [{ id: 1, count: 1 }, { id: 14, count: 2 }], 'new'),
]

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

// Функция читает историю заказов из localStorage,
// а при первом запуске подставляет демо-заказы
function loadOrders() {
  const saved = localStorage.getItem('primeBurgerOrders')
  if (saved === null) {
    return demoOrders
  }

  try {
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) {
      return parsed
    }
    return demoOrders
  } catch {
    return demoOrders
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
      const newUser = {
        ...action.payload,
        role: 'user',
        phone: action.payload.phone || '',
        registeredAt: new Date().toLocaleDateString(),
      }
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

    // Меняет статус заказа в истории
    setOrderStatus: function (state, action) {
      const orderId = action.payload.id
      const status = action.payload.status

      for (let i = 0; i < state.orders.length; i++) {
        if (state.orders[i].id === orderId) {
          state.orders[i].status = status
        }
      }

      saveOrders(state.orders)
    },
  },
})

// Готовые действия авторизации
export const authActions = authSlice.actions

// Сам редьюсер авторизации для хранилища
export const authReducer = authSlice.reducer