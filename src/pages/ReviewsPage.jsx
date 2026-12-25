import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import ReviewsStats from '../components/reviews/ReviewsStats'
import ReviewForm from '../components/reviews/ReviewForm'
import ReviewsList from '../components/reviews/ReviewsList'
import { translations } from '../data/translations'
import './ReviewsPage.css'

// Ключ, под которым отзывы пользователя хранятся в localStorage
const REVIEWS_KEY = 'primeBurgerReviews'

// Базовая средняя оценка и базовое количество отзывов для статистики
const BASE_RATING = 4.9
const BASE_COUNT = 128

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

  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  // Считаем общую сумму оценок для средней оценки
  let totalSum = BASE_RATING * BASE_COUNT
  userReviews.forEach(function (review) {
    totalSum = totalSum + Number(review.rating)
  })

  // Общее количество отзывов и средняя оценка
  const totalCount = BASE_COUNT + userReviews.length
  const averageText = (totalSum / totalCount).toFixed(1)

  // Собираем все отзывы: сначала отзывы пользователя, потом стандартные
  const allReviews = []
  userReviews.forEach(function (review) {
    allReviews.push({ ...review, isUser: true })
  })
  text.defaultReviews.forEach(function (review) {
    allReviews.push({ ...review, isUser: false })
  })

  // Функция добавляет новый отзыв в список и сохраняет его в localStorage
  function handleAddReview(newReview) {
    const newReviews = [newReview, ...userReviews]
    setUserReviews(newReviews)
    saveUserReviews(newReviews)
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

        <div className="reviews-page__layout">
          <ReviewForm onAddReview={handleAddReview} />
          <ReviewsList reviews={allReviews} />
        </div>
      </div>
    </div>
  )
}

export default ReviewsPage