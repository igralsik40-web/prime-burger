import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Heart, ShoppingCart, User } from 'lucide-react'
import { selectTotalCount } from '../../store/cartSlice'
import { uiActions } from '../../store/uiSlice'
import { translations } from '../../data/translations'
import './HeaderActions.css'

// Кнопки действий в шапке: избранное, личный кабинет и корзина
function HeaderActions() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Функция переключает страницы сайта по клику
  const navigate = useNavigate()

  // Берём товары корзины из хранилища
  const cartItems = useSelector((state) => state.cart.items)

  // Берём id блюд в избранном из хранилища
  const favoriteIds = useSelector((state) => state.favorites.items)

  // Берём текущий язык из хранилища
  const language = useSelector((state) => state.ui.language)

  // Находим тексты для выбранного языка
  const currentTexts = translations[language]

  // Считаем общее количество товаров в корзине
  const cartCount = selectTotalCount(cartItems)

  // Функция открывает выдвижную панель корзины
  function handleOpenCart() {
    dispatch(uiActions.openCart())
  }

  // Функция переходит на страницу избранного
  function handleOpenFavorites() {
    navigate('/favorites')
  }

  // Функция переходит в личный кабинет
  function handleOpenAccount() {
    navigate('/account')
  }

  return (
    <div className="actions">
      <button
        type="button"
        className="actions__button"
        title={currentTexts.favorites}
        onClick={handleOpenFavorites}
      >
        <Heart size={20} />
        <span className="actions__label">{currentTexts.favorites}</span>

        {/* Счётчик избранного показываем только если там что-то есть */}
        {favoriteIds.length > 0 ? (
          <span className="actions__count">{favoriteIds.length}</span>
        ) : null}
      </button>

      <button
        type="button"
        className="actions__button"
        title={currentTexts.account}
        onClick={handleOpenAccount}
      >
        <User size={20} />
        <span className="actions__label">{currentTexts.account}</span>
      </button>

      <button
        type="button"
        className="actions__button actions__button_cart"
        title={currentTexts.cart}
        onClick={handleOpenCart}
      >
        <ShoppingCart size={20} />
        <span className="actions__label">{currentTexts.cart}</span>

        {/* Счётчик показываем только если в корзине что-то есть */}
        {cartCount > 0 ? (
          <span className="actions__count">{cartCount}</span>
        ) : null}
      </button>
    </div>
  )
}

export default HeaderActions