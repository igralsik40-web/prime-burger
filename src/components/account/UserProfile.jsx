import { useDispatch, useSelector } from 'react-redux'
import { LogOut, Package, UserRound } from 'lucide-react'
import { authActions } from '../../store/authSlice'
import { translations } from '../../data/translations'
import './UserProfile.css'

// Профиль обычного пользователя с историей заказов
function UserProfile() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём текущего пользователя из хранилища Redux
  const user = useSelector((state) => state.auth.user)

  // Берём все заказы из хранилища Redux
  const orders = useSelector((state) => state.auth.orders)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Отбираем только заказы этого пользователя
  const userOrders = orders.filter(function (order) {
    return order.email === user.email
  })

  // Функция выходит из аккаунта и полностью очищает данные входа
  function handleLogout() {
    dispatch(authActions.logout())
    localStorage.removeItem('primeBurgerUser')
    sessionStorage.removeItem('primeBurgerUser')
  }

  return (
    <div className="profile">
      <div className="profile__card">
        <div className="profile__avatar">
          <UserRound size={30} />
        </div>

        <div className="profile__info">
          <h2 className="profile__name">
            {currentTexts.accountPage.hello}, {user.name}
          </h2>
          <p className="profile__email">{user.email}</p>
        </div>

        <button
          type="button"
          className="profile__logout"
          onClick={handleLogout}
        >
          <LogOut size={17} />
          {currentTexts.accountPage.logout}
        </button>
      </div>

      <h3 className="profile__orders-title">
        <Package size={19} />
        {currentTexts.accountPage.ordersTitle}
      </h3>

      {/* Если заказов нет, показываем сообщение */}
      {userOrders.length === 0 ? (
        <p className="profile__no-orders">
          {currentTexts.accountPage.noOrders}
        </p>
      ) : (
        <div className="profile__orders">
          {userOrders.map(function (order) {
            // Переводим способ заказа на выбранный язык
            let methodText = currentTexts.cartDrawer.delivery
            if (order.method === 'booking') {
              methodText = currentTexts.cartDrawer.booking
            }

            return (
              <div key={order.id} className="profile__order">
                <div className="profile__order-top">
                  <strong>
                    {currentTexts.accountPage.orderNumber} №{order.id}
                  </strong>
                  <span>{order.createdAt}</span>
                </div>

                <p className="profile__order-method">
                  {currentTexts.accountPage.orderMethod}: {methodText}
                </p>

                <ul className="profile__order-items">
                  {order.items.map(function (item) {
                    return (
                      <li key={item.id}>
                        {item.title} — {item.count} шт.
                      </li>
                    )
                  })}
                </ul>

                <div className="profile__order-total">
                  {currentTexts.accountPage.orderTotal}:{' '}
                  <strong>
                    {order.total} {currentTexts.currency}
                  </strong>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default UserProfile