import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Star } from 'lucide-react'
import { translations } from '../../data/translations'
import './ReviewsList.css'

// Список отзывов гостей
function ReviewsList({ reviews }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Отзывы»
  const text = currentTexts.reviewsPage

  // Массив со звёздами для отображения оценки
  const stars = [1, 2, 3, 4, 5]

  return (
    <div className="reviews-list">
      <h2 className="reviews-list__title">{text.listTitle}</h2>

      <div className="reviews-list__items">
        {reviews.map(function (review) {
          // Первая буква имени для круглого аватара
          const firstLetter = review.name.charAt(0).toUpperCase()

          return (
            <motion.div
              key={review.id}
              className="reviews-list__card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <div className="reviews-list__top">
                <div className="reviews-list__author">
                  <span className="reviews-list__avatar">{firstLetter}</span>
                  <div>
                    <div className="reviews-list__name-row">
                      <strong className="reviews-list__name">{review.name}</strong>
                      {/* Помечаем отзыв, который добавил пользователь */}
                      {review.isUser === true ? (
                        <span className="reviews-list__badge">
                          {text.yourBadge}
                        </span>
                      ) : null}
                    </div>
                    <span className="reviews-list__date">{review.date}</span>
                  </div>
                </div>

                <div className="reviews-list__stars">
                  {stars.map(function (star) {
                    // Закрашиваем звезду, если она входит в оценку
                    const isActive = star <= review.rating

                    return (
                      <span
                        key={star}
                        className={
                          isActive === true
                            ? 'reviews-list__star reviews-list__star_active'
                            : 'reviews-list__star'
                        }
                      >
                        <Star size={16} />
                      </span>
                    )
                  })}
                </div>
              </div>

              <p className="reviews-list__text">{review.text}</p>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default ReviewsList