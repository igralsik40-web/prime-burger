import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { MessageSquare, Star } from 'lucide-react'
import { translations } from '../../data/translations'
import './ReviewsStats.css'

// Блок статистики отзывов: средняя оценка и общее количество
function ReviewsStats({ average, total }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Отзывы»
  const text = currentTexts.reviewsPage

  return (
    <div className="reviews-stats">
      <motion.div
        className="reviews-stats__card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
      >
        <span className="reviews-stats__icon">
          <Star size={24} />
        </span>
        <div>
          <div className="reviews-stats__value">{average}</div>
          <div className="reviews-stats__label">{text.statsRatingLabel}</div>
        </div>
      </motion.div>

      <motion.div
        className="reviews-stats__card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.12 }}
      >
        <span className="reviews-stats__icon">
          <MessageSquare size={24} />
        </span>
        <div>
          <div className="reviews-stats__value">{total}</div>
          <div className="reviews-stats__label">{text.statsCountLabel}</div>
        </div>
      </motion.div>
    </div>
  )
}

export default ReviewsStats