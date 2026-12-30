import { useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Send, Star } from 'lucide-react'
import { translations } from '../../data/translations'
import './ReviewForm.css'

// Форма добавления нового отзыва
function ReviewForm({ onAddReview, isSubmitting }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Отзывы»
  const text = currentTexts.reviewsPage

  // Состояния формы: оценка, имя, текст и ошибка
  const [rating, setRating] = useState(5)
  const [name, setName] = useState('')
  const [textValue, setTextValue] = useState('')
  const [error, setError] = useState('')

  // Идёт ли сейчас отправка отзыва: приходит из ReviewsPage
  const isBusy = isSubmitting === true

  // Массив со звёздами для выбора оценки
  const stars = [1, 2, 3, 4, 5]

  // Функция выбирает оценку при клике на звезду
  function handleRatingClick(value) {
    setRating(value)
  }

  // Функция сохраняет введённое имя
  function handleNameChange(event) {
    setName(event.target.value)
  }

  // Функция сохраняет введённый текст отзыва
  function handleTextChange(event) {
    setTextValue(event.target.value)
  }

  // Функция проверяет поля и отправляет отзыв наверх в ReviewsPage.
  // Ждём completition отправки (await onAddReview), чтобы очистить форму
  // только после успешной записи в облако
  async function handleSubmit(event) {
    event.preventDefault()

    // Пока идёт отправка, повторно не отправляем
    if (isBusy === true) {
      return
    }

    if (name.trim() === '' || textValue.trim() === '') {
      setError(text.error)
      return
    }

    // Создаём новый отзыв с текущей датой
    const newReview = {
      id: Date.now(),
      name: name.trim(),
      rating: rating,
      text: textValue.trim(),
      date: new Date().toLocaleDateString(),
    }

    // Отправляем отзыв и ждём подтверждения записи в облако
    await onAddReview(newReview)

    // Очищаем форму только после успешной отправки
    setName('')
    setTextValue('')
    setRating(5)
    setError('')
  }

  return (
    <motion.div
      className="review-form"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55 }}
    >
      <h2 className="review-form__title">{text.formTitle}</h2>
      <p className="review-form__subtitle">{text.formSubtitle}</p>

      <form className="review-form__form" onSubmit={handleSubmit}>
        <div className="review-form__field">
          <span className="review-form__label">{text.ratingLabel}</span>
          <div className="review-form__stars">
            {stars.map(function (star) {
              // Активная звезда, если её номер не больше выбранной оценки
              const isActive = star <= rating

              return (
                <button
                  key={star}
                  type="button"
                  className={
                    isActive === true
                      ? 'review-form__star review-form__star_active'
                      : 'review-form__star'
                  }
                  onClick={function () {
                    handleRatingClick(star)
                  }}
                >
                  <Star size={26} />
                </button>
              )
            })}
          </div>
        </div>

        <label className="review-form__field">
          <span className="review-form__label">{text.nameLabel}</span>
          <input
            type="text"
            className="review-form__input"
            placeholder={text.namePlaceholder}
            value={name}
            onChange={handleNameChange}
          />
        </label>

        <label className="review-form__field">
          <span className="review-form__label">{text.textLabel}</span>
          <textarea
            className="review-form__textarea"
            rows="4"
            placeholder={text.textPlaceholder}
            value={textValue}
            onChange={handleTextChange}
          ></textarea>
        </label>

        <button
          type="submit"
          className="review-form__submit"
          disabled={isBusy}
        >
          <Send size={17} />
          {isBusy ? text.submitting : text.submit}
        </button>
      </form>

      {/* Показываем ошибку, если поля не заполнены */}
      {error !== '' ? (
        <p className="review-form__error">{error}</p>
      ) : null}
    </motion.div>
  )
}

export default ReviewForm