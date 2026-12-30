import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Heart, ShoppingCart, User } from 'lucide-react'
import { uiActions } from '../../store/uiSlice'
import { translations } from '../../data/translations'
import './HeaderActions.css'

// Кнопки действий в шапке: избранное, личный кабинет и корзина.
// На мобильных экранах (≤768px) избранное и личный кабинет прячем —
// они переезжают внутрь бургер-меню, а в шапке остаётся только корзина
function HeaderActions({ showFavorites = true, showAccount = true }) {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Функция переключает страницы сайта по клику
  const navigate = useNavigate()

  // Берём общее количество товаров в корзине из хранилища
  // (оно пересчитывается в редьюсерах корзины при каждом изменении)
  const cartCount = useSelector((state) => state.cart.totalCount)

  // Берём id блюд в избранном из хранилища
  const favoriteIds = useSelector((state) => state.favorites.items)

  // Берём текущий язык из хранилища
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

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
      {/* Избранное: на мобильных скрыто, переехало в бургер-меню */}
      {showFavorites ? (
        <button
          type="button"
          className="actions__button"
          title={currentTexts.favorites}
          aria-label={currentTexts.favorites}
          onClick={handleOpenFavorites}
        >
          <Heart size={20} />

          {/* Оранжевый бейдж избранного показываем только если там что-то есть */}
          {favoriteIds.length > 0 ? (
            <span className="actions__count actions__count_favorite">
              {favoriteIds.length}
            </span>
          ) : null}
        </button>
      ) : null}

      {/* Личный кабинет: на мобильных скрыт, переехал в бургер-меню */}
      {showAccount ? (
        <button
          type="button"
          className="actions__button"
          title={currentTexts.account}
          aria-label={currentTexts.account}
          onClick={handleOpenAccount}
        >
          <User size={20} />
        </button>
      ) : null}

      <button
        type="button"
        className="actions__button actions__button_cart"
        title={currentTexts.cart}
        aria-label={currentTexts.cart}
        onClick={handleOpenCart}
      >
        <ShoppingCart size={20} />

        {/* Контрастный бейдж корзины показываем только если там что-то есть */}
        {cartCount > 0 ? (
          <span className="actions__count">{cartCount}</span>
        ) : null}
      </button>
    </div>
  )
}

export default HeaderActions