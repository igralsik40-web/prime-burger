// Сервис для работы с настоящим REST API.
// Запросы уходят на бесплатный тестовый сервер jsonplaceholder.typicode.com/posts,
// поэтому их видно во вкладке Network в инструментах разработчика браузера (F12).

// Адрес тестового сервера: он отдаёт список постов и умеет их менять
const API_URL = 'https://jsonplaceholder.typicode.com/posts'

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