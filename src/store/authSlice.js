import { createSlice } from '@reduxjs/toolkit'
import { readSharedCache } from '../services/api'

// Ключ маркера активной сессии в sessionStorage: сессия живёт только
// в текущей вкладке браузера. Если маркера нет (первый визит, новая вкладка,
// браузер закрыт и открыт заново) — пользователь считается невошедшим,
// и в «Личном кабинете» показывается форма входа, а не админ-панель
const SESSION_KEY = 'primeBurgerSessionActive'

// Функция читает текущего пользователя из localStorage.
// Важно: без маркера активной сессии в sessionStorage пользователь
// считается невошедшим, даже если его данные остались в localStorage
function loadUser() {
  const hasSession = sessionStorage.getItem(SESSION_KEY) !== null

  if (hasSession === false) {
    return null
  }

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

// Функция читает список зарегистрированных пользователей.
// Основной источник — общий кэш JSONBin (ключ primeBurgerSharedData),
// он же резервная копия localStorage; старый ключ primeBurgerUsers
// используем как дополнительный источник, чтобы не потерять старых данных
function loadUsers() {
  const cached = readSharedCache()

  if (cached !== null && cached.users.length > 0) {
    return cached.users
  }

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

// Функция читает историю заказов.
// Основной источник — общий кэш JSONBin (ключ primeBurgerSharedData);
// старый ключ primeBurgerOrders используем как дополнительный источник
function loadOrders() {
  const cached = readSharedCache()

  if (cached !== null && cached.orders.length > 0) {
    return cached.orders
  }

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

      // Отмечаем сессию как активную в sessionStorage
      sessionStorage.setItem(SESSION_KEY, 'active')
    },

    // Входит в аккаунт под переданным пользователем
    login: function (state, action) {
      state.user = action.payload
      saveUser(state.user)

      // Отмечаем сессию как активную в sessionStorage
      sessionStorage.setItem(SESSION_KEY, 'active')
    },

    // Выходит из аккаунта
    logout: function (state) {
      state.user = null
      saveUser(null)

      // Полностью очищаем сессию: при следующем визите будет форма входа
      localStorage.removeItem('primeBurgerUser')
      sessionStorage.removeItem(SESSION_KEY)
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

    // Удаляет заказ из истории по его id
    deleteOrder: function (state, action) {
      state.orders = state.orders.filter(function (order) {
        return order.id !== action.payload
      })

      saveOrders(state.orders)
    },

    // Загружает актуальные общие данные из облака (JSONBin)
    // и заменяет ими локальные заказы и пользователей
    setSharedData: function (state, action) {
      const sharedData = action.payload

      if (Array.isArray(sharedData.orders) === true) {
        state.orders = sharedData.orders
        saveOrders(state.orders)
      }

      if (Array.isArray(sharedData.users) === true) {
        state.users = sharedData.users
        saveUsers(state.users)
      }
    },
  },
})

// Готовые действия авторизации
export const authActions = authSlice.actions

// Сам редьюсер авторизации для хранилища
export const authReducer = authSlice.reducer