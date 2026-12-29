import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { CalendarDays, Clock, Star, X } from 'lucide-react'
import { translations } from '../../data/translations'
import DishImage from './DishImage'
import './BurgerModal.css'

// Ключ, под которым реальные отзывы гостей хранятся в localStorage
const REVIEWS_KEY = 'primeBurgerReviews'

// Функция загружает реальные отзывы гостей из localStorage
function loadRealReviews() {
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

// Модальное окно с подробной информацией о блюде и бронью столика
function BurgerModal({ burger, onClose }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Данные блюда на выбранном языке
  const burgerName = burger.name[language]
  const burgerDescription = burger.description[language]
  const burgerWeight = burger.weight[language]
  const burgerIngredients = burger.ingredients[language]

  // Реальные отзывы гостей из localStorage (первые два для компактности)
  const reviews = loadRealReviews().slice(0, 2)

  // Состояния формы бронирования: дата, время и признак успешной брони
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [isBooked, setIsBooked] = useState(false)

  // Сегодняшняя дата в формате ГГГГ-ММ-ДД (раньше неё выбрать нельзя)
  const today = new Date().toISOString().split('T')[0]

  // Функция сохраняет выбранную дату
  function handleDateChange(event) {
    setDate(event.target.value)
  }

  // Функция сохраняет выбранное время
  function handleTimeChange(event) {
    setTime(event.target.value)
  }

  // Функция отправляет форму бронирования
  function handleSubmit(event) {
    event.preventDefault()
    if (date !== '' && time !== '') {
      setIsBooked(true)
    }
  }

  // Функция закрывает окно при клике по затемнённому фону
  function handleOverlayClick(event) {
    if (event.target === event.currentTarget) {
      onClose()
    }
  }

  return (
    <motion.div
      className="modal-overlay"
      onClick={handleOverlayClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="modal"
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.96 }}
        transition={{ duration: 0.25 }}
      >
        <button
          type="button"
          className="modal__close"
          onClick={onClose}
          aria-label={currentTexts.modal.close}
        >
          <X size={22} />
        </button>

        <div className="modal__grid">
          <DishImage
            key={burger.id}
            src={burger.image}
            fallback={burger.fallback}
            alt={burgerName}
            className="modal__image"
          />

          <div className="modal__content">
            <h2 className="modal__title">{burgerName}</h2>

            <div className="modal__rating">
              <Star size={17} />
              {burger.rating}
            </div>

            <p className="modal__description">{burgerDescription}</p>

            <div className="modal__info">
              <div className="modal__info-item">
                <span className="modal__info-label">
                  {currentTexts.modal.weight}:
                </span>
                {burgerWeight}
              </div>
              <div className="modal__info-item">
                <span className="modal__info-label">
                  {currentTexts.modal.price}:
                </span>
                {burger.price} {currentTexts.currency}
              </div>
            </div>

            <h3 className="modal__section-title">
              {currentTexts.modal.composition}
            </h3>
            <p className="modal__composition">{burgerIngredients}</p>

            <h3 className="modal__section-title">
              {currentTexts.modal.reviews}
            </h3>
            <div className="modal__reviews">
              {/* Показываем реальные отзывы, только если они есть */}
              {reviews.length === 0 ? (
                <p className="modal__no-reviews">
                  {currentTexts.reviewsPage.noReviews}
                </p>
              ) : null}

              {reviews.map(function (review) {
                return (
                  <div key={review.id} className="modal__review">
                    <p className="modal__review-author">{review.name}</p>
                    <p className="modal__review-text">{review.text}</p>
                  </div>
                )
              })}
            </div>

            <div className="modal__booking">
              <h3 className="modal__section-title">
                {currentTexts.modal.bookingTitle}
              </h3>

              <form className="modal__form" onSubmit={handleSubmit}>
                <label className="modal__field">
                  <span className="modal__field-label">
                    <CalendarDays size={14} />
                    {currentTexts.modal.date}
                  </span>
                  <input
                    type="date"
                    className="modal__input"
                    min={today}
                    value={date}
                    onChange={handleDateChange}
                    required
                  />
                </label>

                <label className="modal__field">
                  <span className="modal__field-label">
                    <Clock size={14} />
                    {currentTexts.modal.time}
                  </span>
                  <input
                    type="time"
                    className="modal__input"
                    value={time}
                    onChange={handleTimeChange}
                    required
                  />
                </label>

                <button type="submit" className="modal__submit">
                  {currentTexts.modal.bookButton}
                </button>
              </form>

              {/* Сообщение показываем только после успешной брони */}
              {isBooked ? (
                <p className="modal__success">{currentTexts.modal.booked}</p>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default BurgerModal