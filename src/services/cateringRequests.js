// Сервис заявок с формы «Кейтеринг и опт».
// Заявки сохраняются в localStorage под ключом prime_burger_catering_requests,
// чтобы администратор видел их в админ-панели.

const STORAGE_KEY = 'prime_burger_catering_requests'

// Функция читает все заявки из localStorage
export function loadCateringRequests() {
  const saved = localStorage.getItem(STORAGE_KEY)

  if (saved === null) {
    return []
  }

  try {
    const parsed = JSON.parse(saved)

    if (Array.isArray(parsed) === true) {
      return parsed
    }

    return []
  } catch {
    return []
  }
}

// Функция сохраняет список заявок в localStorage
function saveCateringRequests(requests) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
}

// Функция добавляет новую заявку в начало списка
export function addCateringRequest(request) {
  const requests = loadCateringRequests()
  requests.unshift(request)
  saveCateringRequests(requests)
}

// Функция меняет статус заявки по её id
export function setCateringRequestStatus(id, status) {
  const requests = loadCateringRequests()

  for (let i = 0; i < requests.length; i++) {
    if (requests[i].id === id) {
      requests[i].status = status
    }
  }

  saveCateringRequests(requests)
}

// Функция удаляет заявку по её id
export function removeCateringRequest(id) {
  const requests = loadCateringRequests().filter(function (request) {
    return request.id !== id
  })

  saveCateringRequests(requests)
}