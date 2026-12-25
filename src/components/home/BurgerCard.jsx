import { useDispatch, useSelector } from 'react-redux'
import { Heart, Star } from 'lucide-react'
import { cartActions } from '../../store/cartSlice'
import { translations } from '../../data/translations'
import DishImage from './DishImage'
import './BurgerCard.css'

// Карточка одного блюда в каталоге
function BurgerCard({ burger, isFavorite, onToggleFavorite, onOpen }) {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Название, описание и вес блюда на выбранном языке
  const burgerName = burger.name[language]
  const burgerDescription = burger.description[language]
  const burgerWeight = burger.weight[language]

  // Функция добавляет блюдо в корзину через Redux
  function handleAddToCart() {
    dispatch(
      cartActions.addItem({
        id: burger.id,
        title: burgerName,
        price: burger.price,
        image: burger.image,
        fallback: burger.fallback,
      }),
    )
  }

  // Функция переключает сердечко «В избранное»
  function handleFavoriteClick(event) {
    event.stopPropagation()
    onToggleFavorite(burger.id)
  }

  // Функция открывает модальное окно с подробностями блюда
  function handleOpen() {
    onOpen(burger)
  }

  // Выбираем класс для сердечка: заполненное или пустое
  let favoriteClass = 'burger-card__favorite'
  if (isFavorite === true) {
    favoriteClass = 'burger-card__favorite burger-card__favorite_active'
  }

  return (
    <article className="burger-card">
      <div className="burger-card__image-wrap" onClick={handleOpen}>
        <DishImage
          src={burger.image}
          fallback={burger.fallback}
          alt={burgerName}
          className="burger-card__image"
        />

        <button
          type="button"
          className={favoriteClass}
          onClick={handleFavoriteClick}
          aria-label={currentTexts.favorites}
        >
          <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="burger-card__body">
        <div className="burger-card__top">
          <h3 className="burger-card__title" onClick={handleOpen}>
            {burgerName}
          </h3>
          <span className="burger-card__rating">
            <Star size={15} />
            {burger.rating}
          </span>
        </div>

        <p className="burger-card__description">{burgerDescription}</p>

        <div className="burger-card__meta">
          <span>{burgerWeight}</span>
          <span className="burger-card__price">
            {burger.price} {currentTexts.currency}
          </span>
        </div>

        <div className="burger-card__actions">
          <button
            type="button"
            className="burger-card__more"
            onClick={handleOpen}
          >
            {currentTexts.catalog.more}
          </button>

          <button
            type="button"
            className="burger-card__cart"
            onClick={handleAddToCart}
          >
            {currentTexts.catalog.addToCart}
          </button>
        </div>
      </div>
    </article>
  )
}

export default BurgerCard