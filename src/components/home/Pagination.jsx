import { useSelector } from 'react-redux'
import { translations } from '../../data/translations'
import './Pagination.css'

// Простое переключение страниц каталога
function Pagination({ currentPage, totalPages, onPageChange }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Если страница всего одна, пагинация не нужна
  if (totalPages <= 1) {
    return null
  }

  // Собираем список номеров страниц
  const pages = []
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i)
  }

  return (
    <div className="pagination">
      <button
        type="button"
        className="pagination__button"
        disabled={currentPage === 1}
        onClick={function () {
          onPageChange(currentPage - 1)
        }}
      >
        {currentTexts.pagination.prev}
      </button>

      {pages.map(function (page) {
        let buttonClass = 'pagination__button'
        if (page === currentPage) {
          buttonClass = 'pagination__button pagination__button_active'
        }

        return (
          <button
            key={page}
            type="button"
            className={buttonClass}
            onClick={function () {
              onPageChange(page)
            }}
          >
            {page}
          </button>
        )
      })}

      <button
        type="button"
        className="pagination__button"
        disabled={currentPage === totalPages}
        onClick={function () {
          onPageChange(currentPage + 1)
        }}
      >
        {currentTexts.pagination.next}
      </button>
    </div>
  )
}

export default Pagination