import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ReviewsStats from '../components/reviews/ReviewsStats'
import ReviewForm from '../components/reviews/ReviewForm'
import ReviewsList from '../components/reviews/ReviewsList'
import { translations } from '../data/translations'
import { fetchCloudReviews, pushReview } from '../services/api'
import './ReviewsPage.css'

// Ключ, под которым отзывы пользователя хранятся в localStorage
const REVIEWS_KEY = 'primeBurgerReviews'

// Функция загружает добавленные пользователем отзывы из localStorage
function loadUserReviews() {
  try {
    const savedReviews = localStorage.getItem(REVIEWS_KEY)
    if (savedReviews !== null) {
      const parsedReviews = JSON.parse(savedReviews)
      if (Array.isArray(parsedReviews) === true) {
        return parsedReviews
      }
    }
  } catch {
    return []
  }
  return []
}

// Функция сохраняет отзывы пользователя в localStorage
function saveUserReviews(reviews) {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews))
  } catch {
    return
  }
}

// Страница «Отзывы»
function ReviewsPage() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Отзывы»
  const text = currentTexts.reviewsPage

  // Отзывы, которые пользователь добавил сам
  const [userReviews, setUserReviews] = useState(loadUserReviews)

  // Идёт ли сейчас отправка отзыва в облако: пока идёт, блокируем кнопку
  // и не даём useEffect перезаписать стейт пустым массивом из облака
  const [isSubmitting, setIsSubmitting] = useState(false)

  // При открытии страницы прокручиваем её в самое начало и загружаем
  // актуальные отзывы из общего облака JSONBin, чтобы видеть отзывы
  // всех пользователей с любого устройства
  useEffect(function () {
    window.scrollTo(0, 0)

    // Пока идёт отправка отзыва, не трогаем стейт: GET не должен
    // перезаписать только что добавленный отзыв пустым массивом
    if (isSubmitting === true) {
      return
    }

    fetchCloudReviews().then(function (result) {
      // Сервер ответил успешно: всегда перезаписываем стейт и localStorage
      // массивом record.reviews || [], даже если он пустой, чтобы старый
      // кэш на телефоне не расходился с ноутбуком
      if (result.ok === true) {
        setUserReviews(result.reviews)
        saveUserReviews(result.reviews)
        return
      }

      // Облако недоступно: показываем локальный кэш, чтобы страница
      // не осталась пустой без интернета
      setUserReviews(loadUserReviews())
    })
  }, [isSubmitting])

  // Считаем общую сумму оценок для средней оценки
  let totalSum = 0
  userReviews.forEach(function (review) {
    totalSum = totalSum + Number(review.rating)
  })

  // Общее количество отзывов и средняя оценка: только по реальным отзывам
  const totalCount = userReviews.length
  const averageText = totalCount > 0 ? (totalSum / totalCount).toFixed(1) : '0.0'

  // Показываем только реальные отзывы, которые оставили гости
  const allReviews = userReviews.map(function (review) {
    return { ...review, isUser: true }
  })

  // Функция добавляет новый отзыв в список: сначала отправляет его в общее
  // облако JSONBin и ждёт подтверждения (200 OK), и только потом обновляет
  // стейт и localStorage. Так отзыв гарантированно не исчезает: стейт
  // меняется только после успешной записи в облако
  async function handleAddReview(newReview) {
    setIsSubmitting(true)

    try {
      // Отправляем отзыв в облако и ждём подтверждения записи
      const isSaved = await pushReview(newReview)

      // Обновляем стейт и localStorage только после успешной записи
      if (isSaved === true) {
        const newReviews = [newReview, ...userReviews]
        setUserReviews(newReviews)
        saveUserReviews(newReviews)
      }
    } finally {
      // Разблокируем кнопку и возвращаем загрузку актуальных отзывов
      setIsSubmitting(false)
    }
  }

  return (
    <div className="reviews-page">
      <div className="reviews-page__container">
        <div className="reviews-page__header">
          <span className="reviews-page__badge">{text.badge}</span>
          <h1 className="reviews-page__title">{text.title}</h1>
          <p className="reviews-page__subtitle">{text.subtitle}</p>
        </div>

        <ReviewsStats average={averageText} total={totalCount} />

        {/* Если отзывов ещё нет, показываем сообщение */}
        {allReviews.length === 0 ? (
          <p className="reviews-page__empty">{text.noReviews}</p>
        ) : null}

        <div className="reviews-page__layout">
          <ReviewForm onAddReview={handleAddReview} isSubmitting={isSubmitting} />
          <ReviewsList reviews={allReviews} />
        </div>
      </div>
    </div>
  )
}

export default ReviewsPage