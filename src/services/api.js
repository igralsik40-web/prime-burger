// Сервис для работы с настоящим REST API.
// Запросы уходят на бесплатный тестовый сервер jsonplaceholder.typicode.com/posts,
// поэтому их видно во вкладке Network в инструментах разработчика браузера (F12).
//
// Дополнительно здесь настроено общее облачное хранилище на JSONBin.io:
// в нём лежат заказы, заявки кейтеринга и пользователи, чтобы их видели
// все устройства и все пользователи сразу.

// Адрес тестового сервера: он отдаёт список постов и умеет их менять
const API_URL = 'https://jsonplaceholder.typicode.com/posts'

// Постоянный URL общего облачного хранилища JSONBin (один на все устройства).
// В бине лежит объект { orders, cateringRequests, users }.
const CLOUD_BIN_URL = 'https://api.jsonbin.io/v3/b/6b33b41120bef432c74bc496'

// Ключ доступа к приватному бину: без него сервер отдаёт ошибку 401
const CLOUD_MASTER_KEY =
  '$2a$10$CDI9Isw85zNLtSkwrCFxGOgLOhZqWWIgbFc1ea/fkK/x/o3GUwPJ2'

// Резервный ключ localStorage: общие данные дублируются сюда,
// чтобы интерфейс отвечал мгновенно и работал без интернета
const SHARED_CACHE_KEY = 'primeBurgerSharedData'

// Общая функция-обёртка над fetch: отправляет запрос и проверяет ответ сервера.
// Если сервер ответил ошибкой, функция выбрасывает исключение с кодом ответа.
async function sendRequest(url, method, body) {
  // Настройки запроса: метод и заголовок, что тело отправляется в формате JSON
  const options = {
    method: method,
    headers: {
      'Content-Type': 'application/json; charset=UTF-8',
    },
  }

  // Тело нужно только для POST и PATCH, поэтому добавляем его не всегда
  if (body !== undefined) {
    options.body = JSON.stringify(body)
  }

  // Сам сетевой запрос в браузерный сервер
  const response = await fetch(url, options)

  // Если сервер ответил кодом 400 или 500, считаем запрос неуспешным
  if (response.ok === false) {
    throw new Error('Сервер ответил ошибкой: ' + response.status)
  }

  // DELETE возвращает пустой ответ, читать его не нужно
  if (response.status === 204) {
    return null
  }

  // Во всех остальных случаях сервер присылает данные в формате JSON
  return response.json()
}

// GET: получает список всех постов с сервера (используется при загрузке меню)
export async function fetchPosts() {
  return sendRequest(API_URL, 'GET')
}

// POST: отправляет новый пост на сервер, в ответ приходит его новый id
export async function createPost(post) {
  return sendRequest(API_URL, 'POST', post)
}

// PATCH: частично изменяет пост на сервере (например, только цену блюда)
export async function updatePost(postId, changes) {
  return sendRequest(API_URL + '/' + postId, 'PATCH', changes)
}

// DELETE: удаляет пост с сервера по его id
export async function deletePost(postId) {
  return sendRequest(API_URL + '/' + postId, 'DELETE')
}

// ===== Общее облачное хранилище (JSONBin.io) =====
// Здесь хранятся общие данные: заказы, заявки кейтеринга и пользователи.
// JSONBin отдаёт ответ вида { record: {...}, metadata: {...} },
// поэтому сами данные лежат внутри поля record.

// Пустой объект данных по умолчанию: если облако ещё пустое или недоступно
function emptySharedData() {
  return {
    orders: [],
    cateringRequests: [],
    users: [],
    dishes: [],
    deletedDishIds: [],
    reviews: [],
  }
}

// Приводит данные из облака к безопасному виду: массивы, без мусора
function normalizeSharedData(raw) {
  const source = raw === null || raw === undefined ? {} : raw

  return {
    orders: Array.isArray(source.orders) ? source.orders : [],
    cateringRequests: Array.isArray(source.cateringRequests)
      ? source.cateringRequests
      : [],
    users: Array.isArray(source.users) ? source.users : [],
    dishes: Array.isArray(source.dishes) ? source.dishes : [],
    deletedDishIds: Array.isArray(source.deletedDishIds)
      ? source.deletedDishIds
      : [],
    reviews: Array.isArray(source.reviews) ? source.reviews : [],
  }
}

// Резервный кэш: читает общие данные из localStorage
function readSharedCache() {
  const saved = localStorage.getItem(SHARED_CACHE_KEY)

  if (saved === null) {
    return null
  }

  try {
    return normalizeSharedData(JSON.parse(saved))
  } catch {
    return null
  }
}

// Резервный кэш: сохраняет общие данные в localStorage
function writeSharedCache(sharedData) {
  localStorage.setItem(SHARED_CACHE_KEY, JSON.stringify(sharedData))
}

// GET: читает актуальные общие данные из облака.
// Если облако недоступно, берёт резервную копию из localStorage.
export async function fetchSharedData() {
  try {
    const response = await fetch(CLOUD_BIN_URL + '/latest', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': CLOUD_MASTER_KEY,
      },
      // Всегда спрашиваем свежую запись у сервера, без кэша браузера:
      // так новое устройство сразу видит блюда и отзывы с других устройств
      cache: 'no-store',
    })

    if (response.ok === false) {
      return readSharedCache()
    }

    const data = await response.json()

    // JSONBin присылает записи внутри поля record
    const sharedData = normalizeSharedData(data.record)

    // Обновляем резервную копию, чтобы данные были и без интернета
    writeSharedCache(sharedData)

    return sharedData
  } catch {
    // Сеть упала: показываем то, что есть в резервном кэше
    return readSharedCache()
  }
}

// GET: читает сырую запись из облака без нормализации.
// Нужна, чтобы при обновлении данных не затереть остальные поля record,
// которые мы не знаем. Если облако недоступно, возвращает null
async function fetchCloudRecord() {
  try {
    const response = await fetch(CLOUD_BIN_URL + '/latest', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': CLOUD_MASTER_KEY,
      },
      // Свежая запись без кэша браузера
      cache: 'no-store',
    })

    if (response.ok === false) {
      return null
    }

    const data = await response.json()

    // JSONBin присылает запись внутри поля record
    return data.record !== null && typeof data.record === 'object'
      ? data.record
      : null
  } catch {
    return null
  }
}

// PUT: отправляет готовую запись в облако целиком.
// При сбое сети повторяет попытку ещё раз, чтобы запись блюд и отзывов
// надёжно попадала в облако. Возвращает true, если сервер принял запись
async function sendCloudRecord(record) {
  const body = JSON.stringify(record)

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(CLOUD_BIN_URL, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'X-Master-Key': CLOUD_MASTER_KEY,
        },
        body: body,
      })

      if (response.ok === true) {
        return true
      }
    } catch {
      // Сеть моргнула: ниже попробуем отправить ещё раз
    }
  }

  return false
}

// PUT: отправляет общие данные в облако.
// Перед отправкой читает текущую запись из облака и объединяет её
// с нашими данными: остальные поля record (например, добавленные вручную)
// не затираются. Возвращает true, если сервер принял запись, иначе false.
export async function saveSharedData(sharedData) {
  const safeData = normalizeSharedData(sharedData)

  // Кэш пишем сразу: интерфейс обновляется мгновенно, даже без сети
  writeSharedCache(safeData)

  // Читаем текущую запись из облака и объединяем с обновляемыми полями
  const cloudRecord = await fetchCloudRecord()
  const mergedRecord =
    cloudRecord === null ? safeData : Object.assign({}, cloudRecord, safeData)

  return sendCloudRecord(mergedRecord)
}

// ===== Добавление записи в общее хранилище =====
// Схема одна для всех: читаем актуальные данные из облака, добавляем запись
// в нужный массив и отправляем весь объект обратно.

// Добавляет запись в указанный массив общего хранилища
async function pushSharedRecord(fieldName, record) {
  const sharedData = await fetchSharedData()
  const current =
    sharedData === null ? emptySharedData() : normalizeSharedData(sharedData)

  const list = current[fieldName]
  list.unshift(record)

  current[fieldName] = list

  return saveSharedData(current)
}

// Удаляет запись из указанного массива общего хранилища по id
async function removeSharedRecord(fieldName, recordId) {
  const sharedData = await fetchSharedData()
  const current =
    sharedData === null ? emptySharedData() : normalizeSharedData(sharedData)

  current[fieldName] = current[fieldName].filter(function (item) {
    return item.id !== recordId
  })

  return saveSharedData(current)
}

// Заказ: добавить новый заказ в общее хранилище
export function pushOrder(order) {
  return pushSharedRecord('orders', order)
}

// Заказ: удалить заказ из общего хранилища
export function removeOrder(orderId) {
  return removeSharedRecord('orders', orderId)
}

// Заказ: сменить статус заказа в общем хранилище
export async function setSharedOrderStatus(orderId, status) {
  const sharedData = await fetchSharedData()

  if (sharedData === null) {
    return false
  }

  const current = normalizeSharedData(sharedData)
  let isFound = false

  for (let i = 0; i < current.orders.length; i++) {
    if (current.orders[i].id === orderId) {
      current.orders[i].status = status
      isFound = true
    }
  }

  // Заказ не найден в облаке: записываем без изменений
  if (isFound === false) {
    return saveSharedData(current)
  }

  return saveSharedData(current)
}

// Заявка кейтеринга: добавить заявку в общее хранилище
export function pushCateringRequest(request) {
  return pushSharedRecord('cateringRequests', request)
}

// Заявка кейтеринга: удалить заявку из общего хранилища
export function removeCateringRequestCloud(requestId) {
  return removeSharedRecord('cateringRequests', requestId)
}

// Заявка кейтеринга: сменить статус заявки в общем хранилище
export async function setSharedCateringStatus(requestId, status) {
  const sharedData = await fetchSharedData()

  if (sharedData === null) {
    return false
  }

  const current = normalizeSharedData(sharedData)

  for (let i = 0; i < current.cateringRequests.length; i++) {
    if (current.cateringRequests[i].id === requestId) {
      current.cateringRequests[i].status = status
    }
  }

  return saveSharedData(current)
}

// Пользователь: добавить нового пользователя в общее хранилище
export function pushUser(user) {
  return pushSharedRecord('users', user)
}

// ===== Блюда (dishes) и отзывы (reviews) =====
// Блюда и отзывы тоже хранятся в общем облаке, чтобы добавленные
// в админке блюда и оставленные отзывы видели все пользователи.

// Максимальная длина Base64-фото в полях блюда: длиннее — заменяем
// лёгкой ссылкой-заглушкой, чтобы запрос не превышал лимит JSONBin.io
const MAX_DISH_IMAGE_LENGTH = 15000

// Лёгкая ссылка-заглушка вместо тяжёлого Base64-фото
const DISH_IMAGE_FALLBACK = '/images/burger.jpg'

// Проверяет, является ли строка тяжёлым Base64-изображением
function isHeavyDataUrl(value) {
  return (
    typeof value === 'string' &&
    value.startsWith('data:') === true &&
    value.length > MAX_DISH_IMAGE_LENGTH
  )
}

// Блюда: сохранить в облако список блюд, которые админ добавил или
// отредактировал. Базовые блюда из burgersData не отправляем, чтобы
// запрос не разрастался и не превышал лимит размера JSONBin.io.
// Также передаём список id удалённых блюд, чтобы другие устройства
// скрывали их у себя. Остальные поля записи (заказы, отзывы и т.д.)
// не затираются: читаем текущую запись и меняем только блюда.
// Тяжёлые Base64-фото длиннее 15000 символов заменяем на лёгкие ссылки
export async function syncDishesCloud(dishes, deletedDishIds) {
  // Приводим список блюд к безопасному виду: заменяем тяжёлые
  // Base64-фото на лёгкую ссылку-заглушку
  const safeDishes = (Array.isArray(dishes) ? dishes : []).map(function (dish) {
    const image = typeof dish.image === 'string' ? dish.image : ''
    const fallback = typeof dish.fallback === 'string' ? dish.fallback : ''

    const safeImage =
      isHeavyDataUrl(image) === true ? DISH_IMAGE_FALLBACK : image
    const safeFallback =
      isHeavyDataUrl(fallback) === true ? safeImage : fallback

    // Если ничего не меняли, возвращаем блюдо как есть
    if (safeImage === image && safeFallback === fallback) {
      return dish
    }

    return Object.assign({}, dish, {
      image: safeImage,
      fallback: safeFallback,
    })
  })

  // Читаем текущую запись из облака, чтобы не затереть её остальные поля
  const cloudRecord = await fetchCloudRecord()
  const baseRecord = cloudRecord === null ? {} : cloudRecord

  const mergedRecord = Object.assign({}, baseRecord, {
    dishes: safeDishes,
    deletedDishIds: Array.isArray(deletedDishIds) ? deletedDishIds : [],
  })

  // Перезаписываем локальный кэш актуальными данными, чтобы меню
  // работало и без интернета
  writeSharedCache(normalizeSharedData(mergedRecord))

  return sendCloudRecord(mergedRecord)
}

// Отзывы: прочитать актуальный массив отзывов из облака.
// Возвращает объект { ok, reviews }: ok=true означает, что сервер ответил
// успешно и reviews — это свежий массив record.reviews || [] (даже пустой),
// ok=false — облако недоступно или вернуло ошибку, reviews=null
export async function fetchCloudReviews() {
  try {
    const response = await fetch(CLOUD_BIN_URL + '/latest', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Master-Key': CLOUD_MASTER_KEY,
      },
      // Всегда спрашиваем свежую запись у сервера, без кэша браузера:
      // так телефон и ноутбук всегда видят одинаковый список отзывов
      cache: 'no-store',
    })

    if (response.ok === false) {
      return { ok: false, reviews: null }
    }

    const data = await response.json()
    const record =
      data.record !== null && typeof data.record === 'object' ? data.record : {}

    return { ok: true, reviews: Array.isArray(record.reviews) ? record.reviews : [] }
  } catch {
    return { ok: false, reviews: null }
  }
}

// Отзывы: добавить новый отзыв в общее хранилище.
// Сначала читаем актуальный record через GET .../latest, добавляем отзыв
// в начало reviews и отправляем PUT со всеми 6 полями вместе
// (orders, cateringRequests, users, reviews, dishes, deletedDishIds),
// чтобы не затереть остальные данные в облаке
export async function pushReview(review) {
  // Читаем актуальную запись из облака, чтобы не затереть её поля
  const cloudRecord = await fetchCloudRecord()
  const baseRecord = cloudRecord === null ? {} : cloudRecord

  const currentReviews = Array.isArray(baseRecord.reviews) ? baseRecord.reviews : []

  // Новый отзыв встаёт в начало списка
  const reviews = [review].concat(currentReviews)

  // Собираем запись со всеми 6 полями: остальные берём из облака как есть
  const mergedRecord = Object.assign({}, baseRecord, {
    orders: Array.isArray(baseRecord.orders) ? baseRecord.orders : [],
    cateringRequests: Array.isArray(baseRecord.cateringRequests)
      ? baseRecord.cateringRequests
      : [],
    users: Array.isArray(baseRecord.users) ? baseRecord.users : [],
    reviews: reviews,
    dishes: Array.isArray(baseRecord.dishes) ? baseRecord.dishes : [],
    deletedDishIds: Array.isArray(baseRecord.deletedDishIds)
      ? baseRecord.deletedDishIds
      : [],
  })

  // Перезаписываем локальный кэш, чтобы отзывы были и без интернета
  writeSharedCache(normalizeSharedData(mergedRecord))

  return sendCloudRecord(mergedRecord)
}

// Экспортируем пустые данные для инициализации в других местах
export { emptySharedData, normalizeSharedData, readSharedCache, writeSharedCache }