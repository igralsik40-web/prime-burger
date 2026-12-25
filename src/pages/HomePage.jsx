import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { translations } from '../data/translations'
import { favoritesActions } from '../store/favoritesSlice'
import { fetchProducts } from '../store/productsSlice'
import HeroSlider from '../components/home/HeroSlider'
import CategorySidebar from '../components/home/CategorySidebar'
import SearchAndFilter from '../components/home/SearchAndFilter'
import Loader from '../components/home/Loader'
import BurgerCard from '../components/home/BurgerCard'
import BurgerModal from '../components/home/BurgerModal'
import Pagination from '../components/home/Pagination'
import './HomePage.css'

// Главная страница: слайдер, категории, поиск, каталог и модальное окно
function HomePage() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Берём список блюд из хранилища Redux
  const products = useSelector((state) => state.products.items)

  // Берём признак загрузки меню из хранилища Redux
  const isLoading = useSelector((state) => state.products.isLoading)

  // Берём список id блюд в избранном из хранилища Redux
  const favoriteIds = useSelector((state) => state.favorites.items)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Состояние загрузки каталога приходит из хранилища Redux (isLoading)

  // Выбранная категория (по умолчанию «Все»)
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Текст поиска
  const [searchText, setSearchText] = useState('')

  // Тип сортировки: default, cheap или expensive
  const [sortType, setSortType] = useState('default')

  // Номер текущей страницы каталога
  const [currentPage, setCurrentPage] = useState(1)

  // Блюдо, для которого открыто модальное окно
  const [selectedBurger, setSelectedBurger] = useState(null)

  // При открытии главной страницы делаем настоящий GET-запрос к серверу.
  // Пока запрос идёт, показываем лоадер, а потом выводим наш список бургеров
  useEffect(() => {
    dispatch(fetchProducts())
  }, [dispatch])

  // Функция выбирает категорию и возвращает каталог на первую страницу
  function handleCategorySelect(categoryKey) {
    setSelectedCategory(categoryKey)
    setCurrentPage(1)
  }

  // Функция меняет текст поиска и возвращает каталог на первую страницу
  function handleSearchChange(value) {
    setSearchText(value)
    setCurrentPage(1)
  }

  // Функция меняет сортировку и возвращает каталог на первую страницу
  function handleSortChange(value) {
    setSortType(value)
    setCurrentPage(1)
  }

  // Функция сбрасывает категорию, поиск и сортировку
  function handleResetFilters() {
    setSelectedCategory('all')
    setSearchText('')
    setSortType('default')
    setCurrentPage(1)
  }

  // Функция открывает модальное окно для выбранного блюда
  function handleOpenModal(burger) {
    setSelectedBurger(burger)
  }

  // Функция закрывает модальное окно
  function handleCloseModal() {
    setSelectedBurger(null)
  }

  // Функция добавляет или убирает блюдо из избранного через Redux
  function handleToggleFavorite(id) {
    dispatch(favoritesActions.toggleFavorite(id))
  }

  // Функция переключает страницу и прокручивает к началу каталога
  function handlePageChange(page) {
    setCurrentPage(page)
    const catalog = document.getElementById('catalog')
    if (catalog !== null) {
      catalog.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Сначала отбираем блюда по категории и поиску
  let filteredBurgers = products.filter(function (burger) {
    let categoryMatch = true
    if (selectedCategory !== 'all') {
      categoryMatch = burger.category === selectedCategory
    }

    let searchMatch = true
    if (searchText.trim() !== '') {
      const burgerName = burger.name[language].toLowerCase()
      const query = searchText.toLowerCase()
      searchMatch = burgerName.includes(query)
    }

    return categoryMatch && searchMatch
  })

  // Если выбрана сортировка по цене, сортируем копию массива
  if (sortType === 'cheap') {
    filteredBurgers = filteredBurgers.slice().sort(function (a, b) {
      return a.price - b.price
    })
  }

  if (sortType === 'expensive') {
    filteredBurgers = filteredBurgers.slice().sort(function (a, b) {
      return b.price - a.price
    })
  }

  // Делим каталог на страницы по 8 блюд
  const itemsPerPage = 8
  const totalPages = Math.ceil(filteredBurgers.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const visibleBurgers = filteredBurgers.slice(
    startIndex,
    startIndex + itemsPerPage,
  )

  return (
    <div className="home-page">
      <HeroSlider />

      <section className="catalog" id="catalog">
        <div className="catalog__header">
          <h2 className="catalog__title">{currentTexts.catalog.title}</h2>
          <p className="catalog__subtitle">{currentTexts.catalog.subtitle}</p>
        </div>

        <div className="catalog__layout">
          <CategorySidebar
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategorySelect}
          />

          <div className="catalog__content">
            <SearchAndFilter
              searchText={searchText}
              onSearchChange={handleSearchChange}
              sortType={sortType}
              onSortChange={handleSortChange}
              onReset={handleResetFilters}
            />

            {/* Пока каталог «загружается», показываем анимацию */}
            {isLoading ? (
              <Loader />
            ) : (
              <div>
                <p className="catalog__count">
                  {currentTexts.catalog.found} {filteredBurgers.length}
                </p>

                {visibleBurgers.length === 0 ? (
                  <div className="catalog__empty">
                    <h3 className="catalog__empty-title">
                      {currentTexts.catalog.emptyTitle}
                    </h3>
                    <p className="catalog__empty-text">
                      {currentTexts.catalog.emptyText}
                    </p>
                  </div>
                ) : (
                  <div className="catalog__grid">
                    {visibleBurgers.map(function (burger, index) {
                      let isFavorite = false
                      if (favoriteIds.includes(burger.id)) {
                        isFavorite = true
                      }

                      return (
                        <motion.div
                          key={burger.id + '-' + selectedCategory + '-' + currentPage}
                          initial={{ opacity: 0, y: 40 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.4, delay: index * 0.05 }}
                        >
                          <BurgerCard
                            burger={burger}
                            isFavorite={isFavorite}
                            onToggleFavorite={handleToggleFavorite}
                            onOpen={handleOpenModal}
                          />
                        </motion.div>
                      )
                    })}
                  </div>
                )}

                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Модальное окно появляется и исчезает с анимацией */}
      <AnimatePresence>
        {selectedBurger !== null ? (
          <BurgerModal burger={selectedBurger} onClose={handleCloseModal} />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default HomePage