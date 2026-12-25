import { useSelector } from 'react-redux'
import { RotateCcw, Search } from 'lucide-react'
import { translations } from '../../data/translations'
import './SearchAndFilter.css'

// Строка живого поиска, сортировки по цене и сброса фильтров
function SearchAndFilter({
  searchText,
  onSearchChange,
  sortType,
  onSortChange,
  onReset,
}) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Функция передаёт введённый текст наверх, в главную страницу
  function handleSearchInput(event) {
    onSearchChange(event.target.value)
  }

  // Функция передаёт выбранную сортировку наверх, в главную страницу
  function handleSortSelect(event) {
    onSortChange(event.target.value)
  }

  return (
    <div className="search-filter">
      <div className="search-filter__search">
        <Search size={18} className="search-filter__icon" />
        <input
          type="text"
          className="search-filter__input"
          placeholder={currentTexts.catalog.searchPlaceholder}
          value={searchText}
          onChange={handleSearchInput}
        />
      </div>

      <div className="search-filter__sort">
        <label className="search-filter__label" htmlFor="sort-select">
          {currentTexts.catalog.sortLabel}
        </label>
        <select
          id="sort-select"
          className="search-filter__select"
          value={sortType}
          onChange={handleSortSelect}
        >
          <option value="default">{currentTexts.catalog.sortDefault}</option>
          <option value="cheap">{currentTexts.catalog.sortCheap}</option>
          <option value="expensive">{currentTexts.catalog.sortExpensive}</option>
        </select>
      </div>

      <button
        type="button"
        className="search-filter__reset"
        onClick={onReset}
      >
        <RotateCcw size={16} />
        {currentTexts.catalog.reset}
      </button>
    </div>
  )
}

export default SearchAndFilter