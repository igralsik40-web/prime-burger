import { useSelector } from 'react-redux'
import { translations } from '../../data/translations'
import './CategorySidebar.css'

// Боковое меню категорий каталога
function CategorySidebar({ selectedCategory, onSelectCategory }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Список категорий для текущего языка
  const categories = currentTexts.categories

  return (
    <aside className="sidebar">
      <h3 className="sidebar__title">{currentTexts.catalog.categoriesTitle}</h3>

      <div className="sidebar__list">
        {categories.map(function (category) {
          let buttonClass = 'sidebar__button'
          if (category.key === selectedCategory) {
            buttonClass = 'sidebar__button sidebar__button_active'
          }

          return (
            <button
              key={category.key}
              type="button"
              className={buttonClass}
              onClick={function () {
                onSelectCategory(category.key)
              }}
            >
              {category.title}
            </button>
          )
        })}
      </div>
    </aside>
  )
}

export default CategorySidebar