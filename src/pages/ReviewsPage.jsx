import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ReviewsStats from '../components/reviews/ReviewsStats'
import ReviewForm from '../components/reviews/ReviewForm'
import ReviewsList from '../components/reviews/ReviewsList'
import { translations } from '../data/translations'
import { fetchSharedData, pushReview } from '../services/api'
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

  // При открытии страницы прокручиваем её в самое начало и загружаем
  // актуальные отзывы из общего облака JSONBin, чтобы видеть отзывы
  // всех пользователей с любого устройства
  useEffect(function () {
    window.scrollTo(0, 0)

    fetchSharedData().then(function (sharedData) {
      if (sharedData === null || sharedData.reviews.length === 0) {
        return
      }

      // Объединяем отзывы из облака с локальными: облачные приоритетнее,
      // но локальные уникальные отзывы тоже сохраняем
      const cloudReviews = sharedData.reviews
      const localReviews = loadUserReviews()

      const mergedReviews = cloudReviews.slice()

      localReviews.forEach(function (localReview) {
        let isDuplicate = false

        for (let i = 0; i < cloudReviews.length; i++) {
          if (cloudReviews[i].id === localReview.id) {
            isDuplicate = true
          }
        }

        if (isDuplicate === false) {
          mergedReviews.push(localReview)
        }
      })

      // Сортируем по дате: новые сверху
      mergedReviews.sort(function (a, b) {
        return b.id - a.id
      })

      setUserReviews(mergedReviews)
      saveUserReviews(mergedReviews)
    })
  }, [])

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

  // Функция добавляет новый отзыв в список: сохраняет его в localStorage
  // (мгновенный отклик) и отправляет в общее облако JSONBin, чтобы отзыв
  // увидели все пользователи на всех устройствах
  function handleAddReview(newReview) {
    const newReviews = [newReview, ...userReviews]
    setUserReviews(newReviews)
    saveUserReviews(newReviews)

    // Отправляем отзыв в общее облачное хранилище
    pushReview(newReview)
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
          <ReviewForm onAddReview={handleAddReview} />
          <ReviewsList reviews={allReviews} />
        </div>
      </div>
    </div>
  )
}

export default ReviewsPage