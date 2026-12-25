import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { translations } from '../data/translations'
import { favoritesActions } from '../store/favoritesSlice'
import BurgerCard from '../components/home/BurgerCard'
import BurgerModal from '../components/home/BurgerModal'
import './FavoritesPage.css'

// Страница «Избранное»: показывает блюда, отмеченные сердечком
function FavoritesPage() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём список блюд из хранилища Redux
  const products = useSelector((state) => state.products.items)

  // Берём список id избранных блюд из хранилища Redux
  const favoriteIds = useSelector((state) => state.favorites.items)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Блюдо, для которого открыто модальное окно
  const [selectedBurger, setSelectedBurger] = useState(null)

  // Отбираем из каталога только те блюда, что есть в избранном
  const favoriteBurgers = products.filter(function (burger) {
    return favoriteIds.includes(burger.id)
  })

  // Функция убирает блюдо из избранного через Redux
  function handleToggleFavorite(id) {
    dispatch(favoritesActions.toggleFavorite(id))
  }

  // Функция открывает модальное окно блюда
  function handleOpenModal(burger) {
    setSelectedBurger(burger)
  }

  // Функция закрывает модальное окно
  function handleCloseModal() {
    setSelectedBurger(null)
  }

  return (
    <div className="favorites-page">
      <div className="favorites-page__container">
        <div className="favorites-page__header">
          <h1 className="favorites-page__title">
            {currentTexts.favoritesPage.title}
          </h1>
          <p className="favorites-page__subtitle">
            {currentTexts.favoritesPage.subtitle}
          </p>
        </div>

        {/* Если избранное пустое, показываем подсказку */}
        {favoriteBurgers.length === 0 ? (
          <div className="favorites-page__empty">
            <h2>{currentTexts.favoritesPage.emptyTitle}</h2>
            <p>{currentTexts.favoritesPage.emptyText}</p>
            <Link to="/" className="favorites-page__button">
              {currentTexts.favoritesPage.goCatalog}
            </Link>
          </div>
        ) : (
          <div className="favorites-page__grid">
            {favoriteBurgers.map(function (burger, index) {
              return (
                <motion.div
                  key={burger.id}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                >
                  <BurgerCard
                    burger={burger}
                    isFavorite={true}
                    onToggleFavorite={handleToggleFavorite}
                    onOpen={handleOpenModal}
                  />
                </motion.div>
              )
            })}
          </div>
        )}
      </div>

      {/* Модальное окно появляется и исчезает с анимацией */}
      <AnimatePresence>
        {selectedBurger !== null ? (
          <BurgerModal burger={selectedBurger} onClose={handleCloseModal} />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

export default FavoritesPage