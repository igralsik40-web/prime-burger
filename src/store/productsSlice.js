import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { burgersData } from '../data/burgersData'
import {
  fetchPosts,
  createPost,
  updatePost,
  deletePost,
  fetchSharedData,
  syncDishesCloud,
} from '../services/api'

// Ключ, по которому список блюд хранится в localStorage браузера
const STORAGE_KEY = 'primeBurgerProducts'

// Функция чинит старые сохранённые данные: заменяет битые внешние ссылки
// на Unsplash и удалённые .svg-заглушки на локальные фотографии из burgersData
function migrateProducts(items) {
  let changed = false

  const migrated = items.map(function (product) {
    // Ищем стартовое блюдо с таким же id, чтобы взять его актуальные фото
    const original = burgersData.find(function (item) {
      return item.id === product.id
    })

    if (original === undefined) {
      return product
    }

    let image = product.image
    let fallback = product.fallback

    // Внешняя ссылка Unsplash может не загружаться — меняем на локальное фото
    if (typeof image === 'string' && image.includes('images.unsplash.com')) {
      image = original.image
      changed = true
    }

    // Старые .svg-заглушки мы удалили — меняем на локальные .jpg
    if (typeof fallback === 'string' && fallback.endsWith('.svg')) {
      fallback = original.fallback
      changed = true
    }

    return { ...product, image: image, fallback: fallback }
  })

  // Если что-то починили, сохраняем обновлённый список обратно в localStorage
  if (changed === true) {
    saveProducts(migrated)
  }

  return migrated
}

// Функция читает список блюд из localStorage, а если там пусто - берёт стартовые данные
function loadProducts() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) {
    return burgersData
  }

  try {
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) {
      return migrateProducts(parsed)
    }
    return burgersData
  } catch {
    return burgersData
  }
}

// Функция сохраняет список блюд в localStorage
function saveProducts(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
}

// Функция ищет блюдо в списке по его id
function findProduct(products, productId) {
  return products.find(function (item) {
    return item.id === productId
  })
}

// Функция собирает список блюд для каталога: это наш список бургеров
// с локальными картинками, объединённый с блюдами, которые админ сохранил
// в localStorage. Каждому блюду подставляет id на сервере (serverId),
// именно этот id потом уходит в PATCH и DELETE запросы.
function buildProducts() {
  // Полный список: стартовые бургеры плюс всё добавленное админом
  const allProducts = loadProducts()

  return allProducts.map(function (product) {
    // У своих бургеров id совпадает с id поста на сервере (1, 2, 3...),
    // а у блюд, добавленных админом, serverId вернул сам POST-запрос
    const serverId = product.serverId ?? product.id

    return { ...product, serverId: serverId }
  })
}

// Функция объединяет актуальный список блюд из облака с базовым списком:
// блюда из облака заменяют или дополняют базовые, удалённые (deletedDishIds)
// скрываются. Так добавленный в админке бургер виден всем пользователям.
function mergeCloudProducts(cloudDishes, deletedDishIds) {
  // Начинаем с локального списка блюд
  const merged = loadProducts()

  // Список удалённых id для быстрого поиска
  const deletedSet = {}
  deletedDishIds.forEach(function (id) {
    deletedSet[id] = true
  })

  // Блюда из облака: заменяем существующие по id или добавляем новые
  cloudDishes.forEach(function (cloudProduct) {
    let foundIndex = -1

    for (let i = 0; i < merged.length; i++) {
      if (merged[i].id === cloudProduct.id) {
        foundIndex = i
        break
      }
    }

    if (foundIndex >= 0) {
      // Блюдо уже есть — обновляем его данными из облака
      merged[foundIndex] = cloudProduct
    } else {
      // Новое блюдо из облака — добавляем в список
      merged.push(cloudProduct)
    }
  })

  // Убираем удалённые блюда
  const filtered = merged.filter(function (product) {
    return deletedSet[product.id] !== true
  })

  // Сохраняем объединённый список в localStorage
  saveProducts(filtered)

  return filtered
}

// GET-запрос: при открытии меню спрашиваем сервер про его посты,
// а показываем при этом свой список бургеров из localStorage.
// Всегда подгружаем актуальные блюда из общего облака JSONBin:
// изменённые цены и названия, новые блюда и deletedDishIds
export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async function () {
    // Настоящий сетевой запрос на бесплатный тестовый сервер.
    // Если сервер недоступен, это не критично: блюда всё равно
    // подгружаются из облака JSONBin и локального кэша
    try {
      const posts = await fetchPosts()

      // Если сервер ответил не списком, просто игнорируем этот источник
      if (Array.isArray(posts) === false) {
        throw new Error('Сервер вернул неверный ответ')
      }
    } catch {
      // Тестовый сервер упал: продолжаем загрузку блюд из облака
    }

    // Всегда подгружаем актуальные блюда из общего облака JSONBin
    const sharedData = await fetchSharedData()
    let products = buildProducts()
    let deletedDishIds = []

    if (sharedData !== null) {
      // Объединяем локальный список с блюдами из облака и применяем
      // список удалённых блюд, а кэш localStorage перезаписывается
      products = mergeCloudProducts(sharedData.dishes, sharedData.deletedDishIds)
      deletedDishIds = sharedData.deletedDishIds
    }

    // Возвращаем список блюд и id удалённых блюд из облака
    return { products: products, deletedDishIds: deletedDishIds }
  },
)

// POST-запрос: отправляем новое блюдо на сервер и добавляем его в каталог
export const addProductOnServer = createAsyncThunk(
  'products/add',
  async function (product) {
    // Готовим данные в том виде, который понимает тестовый сервер
    const serverData = {
      userId: 1,
      title: product.name.RU,
      body: product.description.RU,
      price: product.price,
      category: product.category,
      image: product.image,
    }

    // Настоящий POST-запрос: сервер вернёт созданный пост с новым id
    const createdPost = await createPost(serverData)

    // Возвращаем блюдо уже с id с сервера, его потом используют PATCH и DELETE
    return { ...product, serverId: createdPost.id }
  },
)

// PATCH-запрос: меняем цену блюда и отправляем изменение на сервер
export const updateProductOnServer = createAsyncThunk(
  'products/update',
  async function (payload, thunkAPI) {
    // Ищем блюдо в хранилище, чтобы узнать его id на сервере
    const product = findProduct(thunkAPI.getState().products.items, payload.id)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // Настоящий PATCH-запрос: отправляем только изменённую цену
    await updatePost(product.serverId, { price: payload.price })

    return { id: payload.id, price: payload.price }
  },
)

// PATCH-запрос: меняем все поля блюда (название, цену, категорию, картинку, описание)
export const updateProductFieldsOnServer = createAsyncThunk(
  'products/updateFields',
  async function (payload, thunkAPI) {
    // Ищем блюдо в хранилище, чтобы узнать его id на сервере
    const product = findProduct(thunkAPI.getState().products.items, payload.id)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // Настоящий PATCH-запрос: отправляем изменённые поля на сервер
    await updatePost(product.serverId, {
      title: payload.changes.name.RU,
      body: payload.changes.description.RU,
      price: payload.changes.price,
      category: payload.changes.category,
      image: payload.changes.image,
    })

    return { id: payload.id, changes: payload.changes }
  },
)

// DELETE-запрос: удаляем блюдо и с сервера, и из каталога
export const deleteProductOnServer = createAsyncThunk(
  'products/remove',
  async function (productId, thunkAPI) {
    // Ищем блюдо в хранилище, чтобы взять его id на сервере
    const product = findProduct(thunkAPI.getState().products.items, productId)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // Настоящий DELETE-запрос по адресу конкретного поста на сервере
    await deletePost(product.serverId)

    // Возвращаем id удалённого блюда, чтобы редьюсер убрал его из списка
    return productId
  },
)

// Включаем состояние «сервер сейчас обрабатывает запрос»
function startSaving(state) {
  state.isSaving = true
}

// Выключаем состояние отправки запроса к серверу
function stopSaving(state) {
  state.isSaving = false
}

// Слайс товаров: хранит блюда каталога и умеет работать с настоящим API
const productsSlice = createSlice({
  name: 'products',
  initialState: {
    // Список блюд: сразу берём то, что сохранено в localStorage
    items: buildProducts(),
    // Показываем лоадер, пока идёт GET-запрос к серверу
    isLoading: true,
    // Показывает, что идёт POST, PATCH или DELETE запрос
    isSaving: false,
    // Список id удалённых блюд: синхронизируется с облаком,
    // чтобы другие устройства скрывали удалённые базовые блюда
    deletedDishIds: [],
  },
  reducers: {},
  extraReducers: function (builder) {
    builder
      // GET-запрос начался: показываем лоадер
      .addCase(fetchProducts.pending, function (state) {
        state.isLoading = true
      })

      // GET-запрос закончился: кладем готовый список блюд в хранилище
      .addCase(fetchProducts.fulfilled, function (state, action) {
        state.items = action.payload.products

        // Запоминаем id удалённых блюд из облака: иначе следующая
        // отправка блюд с этого устройства вернула бы удалённые позиции
        state.deletedDishIds = action.payload.deletedDishIds

        state.isLoading = false
      })

      // GET-запрос упал: сервер не ответил, но локальный список остаётся
      .addCase(fetchProducts.rejected, function (state) {
        state.isLoading = false
      })

      // POST, PATCH и DELETE: помечаем, что идёт запрос к серверу
      .addCase(addProductOnServer.pending, startSaving)
      .addCase(updateProductOnServer.pending, startSaving)
      .addCase(updateProductFieldsOnServer.pending, startSaving)
      .addCase(deleteProductOnServer.pending, startSaving)

      // POST-запрос закончился: добавляем блюдо с id, которое вернул сервер
      .addCase(addProductOnServer.fulfilled, function (state, action) {
        state.items.push(action.payload)
        saveProducts(state.items)
        state.isSaving = false

        // Отправляем обновлённый список блюд в общее облако JSONBin,
        // чтобы добавленное блюдо видели все пользователи
        syncDishesCloud(state.items, state.deletedDishIds)
      })

      // PATCH-запрос закончился: меняем цену блюда в каталоге
      .addCase(updateProductOnServer.fulfilled, function (state, action) {
        const product = findProduct(state.items, action.payload.id)

        if (product !== undefined) {
          product.price = action.payload.price
        }

        saveProducts(state.items)
        state.isSaving = false

        // Отправляем обновлённый список блюд в общее облако JSONBin
        syncDishesCloud(state.items, state.deletedDishIds)
      })

      // PATCH-запрос полей закончился: обновляем блюдо в каталоге
      .addCase(updateProductFieldsOnServer.fulfilled, function (state, action) {
        const product = findProduct(state.items, action.payload.id)

        if (product !== undefined) {
          product.name = action.payload.changes.name
          product.price = action.payload.changes.price
          product.category = action.payload.changes.category
          product.image = action.payload.changes.image
          product.fallback = action.payload.changes.image
          product.description = action.payload.changes.description
          product.ingredients = action.payload.changes.description
        }

        saveProducts(state.items)
        state.isSaving = false

        // Отправляем обновлённый список блюд в общее облако JSONBin
        syncDishesCloud(state.items, state.deletedDishIds)
      })

      // DELETE-запрос закончился: убираем блюдо из каталога
      .addCase(deleteProductOnServer.fulfilled, function (state, action) {
        const productId = action.payload
        state.items = state.items.filter(function (item) {
          return item.id !== productId
        })

        // Отмечаем id удалённого блюда, чтобы облако знало, что его скрыть
        if (state.deletedDishIds.includes(productId) === false) {
          state.deletedDishIds.push(productId)
        }

        saveProducts(state.items)
        state.isSaving = false

        // Отправляем обновлённый список блюд и удалённые id в облако
        syncDishesCloud(state.items, state.deletedDishIds)
      })

      // Если любой запрос к серверу упал, просто выключаем состояние загрузки
      .addCase(addProductOnServer.rejected, stopSaving)
      .addCase(updateProductOnServer.rejected, stopSaving)
      .addCase(updateProductFieldsOnServer.rejected, stopSaving)
      .addCase(deleteProductOnServer.rejected, stopSaving)
  },
})

// Сам редьюсер товаров для хранилища
export const productsReducer = productsSlice.reducer