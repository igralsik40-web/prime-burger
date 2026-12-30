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

// Функция выбирает блюда, которые админ добавил или отредактировал:
// только они уходят в облако JSONBin. Базовые блюда из burgersData
// не отправляем, чтобы запрос не разрастался и не превышал лимит
function isSyncableDish(product) {
  return product.isCustom === true || product.isEdited === true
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

// POST-запрос: отправляем новое блюдо на сервер и добавляем его в каталог.
// Тестовый сервер jsonplaceholder может быть недоступен — это не мешает
// сохранить блюдо: оно всё равно попадает в облако JSONBin и кэш браузера
export const addProductOnServer = createAsyncThunk(
  'products/add',
  async function (product, thunkAPI) {
    // Готовим данные в том виде, который понимает тестовый сервер
    const serverData = {
      userId: 1,
      title: product.name.RU,
      body: product.description.RU,
      price: product.price,
      category: product.category,
      image: product.image,
    }

    // POST-запрос на тестовый сервер: при сбое остаётся наш локальный id,
    // а блюдо в любом случае уйдёт в общее облако JSONBin
    let serverId = product.id

    try {
      const createdPost = await createPost(serverData)

      if (createdPost !== null && createdPost.id !== undefined) {
        serverId = createdPost.id
      }
    } catch {
      // Тестовый сервер упал: продолжаем без его id
    }

    // Новое блюдо помечаем флагом isCustom: в облако JSONBin уходят
    // только добавленные и отредактированные админом блюда, а базовые
    // позиции из burgersData не отправляем
    const newProduct = { ...product, serverId: serverId, isCustom: true }

    // Собираем список блюд с новым блюдом и отправляем в облако только
    // кастомные позиции. Ждём запись (await), чтобы блюдо гарантированно
    // было в облаке до обновления страницы и его увидел телефон
    const state = thunkAPI.getState().products
    const items = state.items.concat([newProduct])

    await syncDishesCloud(items.filter(isSyncableDish), state.deletedDishIds)

    // Возвращаем блюдо уже с id с сервера, его потом используют PATCH и DELETE
    return newProduct
  },
)

// PATCH-запрос: меняем цену блюда и отправляем изменение на сервер.
// Сбой тестового сервера не блокирует обновление: цена всё равно
// сохраняется локально и уходит в облако JSONBin
export const updateProductOnServer = createAsyncThunk(
  'products/update',
  async function (payload, thunkAPI) {
    const state = thunkAPI.getState().products

    // Ищем блюдо в хранилище, чтобы узнать его id на сервере
    const product = findProduct(state.items, payload.id)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // PATCH-запрос на тестовый сервер: при сбое просто пропускаем его
    try {
      await updatePost(product.serverId, { price: payload.price })
    } catch {
      // Тестовый сервер упал: изменение уйдёт в облако JSONBin
    }

    // Меняем цену в копии списка и помечаем блюдо флагом isEdited:
    // в облако уходят только добавленные и отредактированные админом
    // блюда, базовые позиции из burgersData не отправляем
    const items = state.items.map(function (item) {
      if (item.id !== payload.id) {
        return item
      }

      return { ...item, price: payload.price, isEdited: true }
    })

    // Ждём запись в облако (await), чтобы изменение гарантированно
    // было в облаке до обновления страницы и его увидел телефон
    await syncDishesCloud(items.filter(isSyncableDish), state.deletedDishIds)

    return { id: payload.id, price: payload.price }
  },
)

// PATCH-запрос: меняем все поля блюда (название, цену, категорию, картинку, описание).
// Сбой тестового сервера не блокирует обновление блюда в облаке JSONBin
export const updateProductFieldsOnServer = createAsyncThunk(
  'products/updateFields',
  async function (payload, thunkAPI) {
    const state = thunkAPI.getState().products

    // Ищем блюдо в хранилище, чтобы узнать его id на сервере
    const product = findProduct(state.items, payload.id)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // PATCH-запрос на тестовый сервер: при сбое просто пропускаем его
    try {
      await updatePost(product.serverId, {
        title: payload.changes.name.RU,
        body: payload.changes.description.RU,
        price: payload.changes.price,
        category: payload.changes.category,
        image: payload.changes.image,
      })
    } catch {
      // Тестовый сервер упал: изменение уйдёт в облако JSONBin
    }

    // Применяем изменения в копии списка и помечаем блюдо флагом isEdited:
    // в облако уходят только добавленные и отредактированные админом блюда
    const items = state.items.map(function (item) {
      if (item.id !== payload.id) {
        return item
      }

      return {
        ...item,
        name: payload.changes.name,
        price: payload.changes.price,
        category: payload.changes.category,
        image: payload.changes.image,
        fallback: payload.changes.image,
        description: payload.changes.description,
        ingredients: payload.changes.description,
        isEdited: true,
      }
    })

    // Ждём запись в облако (await), чтобы изменение гарантированно
    // было в облаке до обновления страницы и его увидел телефон
    await syncDishesCloud(items.filter(isSyncableDish), state.deletedDishIds)

    return { id: payload.id, changes: payload.changes }
  },
)

// DELETE-запрос: удаляем блюдо и с сервера, и из каталога.
// Сбой тестового сервера не блокирует удаление: блюдо всё равно
// исчезает из каталога, а его id уходит в облако как deletedDishId
export const deleteProductOnServer = createAsyncThunk(
  'products/remove',
  async function (productId, thunkAPI) {
    const state = thunkAPI.getState().products

    // Ищем блюдо в хранилище, чтобы взять его id на сервере
    const product = findProduct(state.items, productId)

    if (product === undefined) {
      throw new Error('Блюдо не найдено')
    }

    // DELETE-запрос по адресу конкретного поста: при сбое пропускаем его
    try {
      await deletePost(product.serverId)
    } catch {
      // Тестовый сервер упал: удаление уйдёт в облако JSONBin
    }

    // Убираем блюдо из списка и запоминаем его id как удалённый:
    // другие устройства скроют его по deletedDishIds
    const items = state.items.filter(function (item) {
      return item.id !== productId
    })

    const deletedDishIds =
      state.deletedDishIds.includes(productId) === true
        ? state.deletedDishIds
        : state.deletedDishIds.concat([productId])

    // В облако уходят только добавленные/отредактированные админом блюда.
    // Ждём запись (await), чтобы удаление гарантированно было в облаке
    // до обновления страницы и его увидел телефон
    await syncDishesCloud(items.filter(isSyncableDish), deletedDishIds)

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

      // POST-запрос закончился: добавляем блюдо с id, которое вернул сервер.
      // Отправка в облако JSONBin уже выполнена с await в самом thunk
      .addCase(addProductOnServer.fulfilled, function (state, action) {
        state.items.push(action.payload)
        saveProducts(state.items)
        state.isSaving = false
      })

      // PATCH-запрос закончился: меняем цену блюда в каталоге.
      // Отправка в облако JSONBin уже выполнена с await в самом thunk
      .addCase(updateProductOnServer.fulfilled, function (state, action) {
        const product = findProduct(state.items, action.payload.id)

        if (product !== undefined) {
          product.price = action.payload.price
          product.isEdited = true
        }

        saveProducts(state.items)
        state.isSaving = false
      })

      // PATCH-запрос полей закончился: обновляем блюдо в каталоге.
      // Отправка в облако JSONBin уже выполнена с await в самом thunk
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
          product.isEdited = true
        }

        saveProducts(state.items)
        state.isSaving = false
      })

      // DELETE-запрос закончился: убираем блюдо из каталога.
      // Отправка в облако JSONBin уже выполнена с await в самом thunk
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