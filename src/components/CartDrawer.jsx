import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react'
import { cartActions } from '../store/cartSlice'
import { authActions } from '../store/authSlice'
import { uiActions } from '../store/uiSlice'
import { pushOrder } from '../services/api'
import { translations } from '../data/translations'
import DishImage from './home/DishImage'
import './CartDrawer.css'

// Выдвижная панель корзины, которая открывается справа
function CartDrawer() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём признак, открыта ли корзина, из хранилища Redux
  const isCartOpen = useSelector((state) => state.ui.isCartOpen)

  // Берём товары корзины из хранилища Redux
  const cartItems = useSelector((state) => state.cart.items)

  // Берём текущего пользователя из хранилища Redux
  const user = useSelector((state) => state.auth.user)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Состояния формы оформления заказа: телефон сразу начинается с кода +996
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('+996')
  const [method, setMethod] = useState('delivery')
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')

  // Состояние успешного заказа и текст ошибки
  const [isSuccess, setIsSuccess] = useState(false)
  const [error, setError] = useState('')

  // Когда корзина открыта, запрещаем прокрутку страницы
  useEffect(
    function () {
      if (isCartOpen) {
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = ''
      }
    },
    [isCartOpen],
  )

  // Берём общую стоимость заказа из хранилища
  // (она пересчитывается в редьюсерах корзины при каждом изменении)
  const totalPrice = useSelector((state) => state.cart.totalPrice)

  // Функция закрывает корзину и очищает форму
  function handleClose() {
    dispatch(uiActions.closeCart())
    setIsSuccess(false)
    setName('')
    setPhone('+996')
    setDate('')
    setTime('')
    setError('')
  }

  // Функция сохраняет введённое имя
  function handleNameChange(event) {
    setName(event.target.value)
  }

  // Функция сохраняет введённый телефон: префикс +996 нестираемый,
  // после него только цифры, максимум 9 цифр (итого 13 символов +996XXXXXXXXX)
  function handlePhoneChange(event) {
    // Оставляем только цифры
    const digits = event.target.value.replace(/\D/g, '')

    // Префикс +996 всегда на месте: пользователь не может его стереть или изменить
    let afterPrefix = digits

    if (afterPrefix.startsWith('996')) {
      afterPrefix = afterPrefix.slice(3)
    }

    // После кода страны максимум 9 цифр
    if (afterPrefix.length > 9) {
      afterPrefix = afterPrefix.slice(0, 9)
    }

    setPhone('+996' + afterPrefix)
  }

  // Функция сохраняет выбранный способ получения
  function handleMethodChange(event) {
    setMethod(event.target.value)
  }

  // Функция сохраняет выбранную дату брони
  function handleDateChange(event) {
    setDate(event.target.value)
  }

  // Функция сохраняет выбранное время брони
  function handleTimeChange(event) {
    setTime(event.target.value)
  }

  // Функция увеличивает количество товара на одну штуку
  function handleIncrease(id) {
    dispatch(cartActions.increaseCount(id))
  }

  // Функция уменьшает количество товара на одну штуку
  function handleDecrease(id) {
    dispatch(cartActions.decreaseCount(id))
  }

  // Функция удаляет товар из корзины
  function handleRemove(id) {
    dispatch(cartActions.removeItem(id))
  }

  // Функция отправляет форму оформления заказа
  function handleSubmit(event) {
    event.preventDefault()

    if (name.trim() === '' || phone.trim() === '') {
      setError(currentTexts.cartDrawer.error)
      return
    }

    // Номер должен быть строго в формате +996XXXXXXXXX:
    // код +996 и ровно 9 цифр после него (итого 13 символов)
    const phoneDigits = phone.trim().replace(/\D/g, '')
    if (phoneDigits.length !== 12 || phone.trim().slice(0, 4) !== '+996') {
      setError(currentTexts.cartDrawer.errorPhone)
      return
    }

    // Собираем новый заказ и сохраняем его в историю
    const order = {
      id: Date.now(),
      email: 'guest',
      customerName: name.trim(),
      phone: phone.trim(),
      method: method,
      date: date,
      time: time,
      items: cartItems,
      total: totalPrice,
      createdAt: new Date().toLocaleString(),
    }

    if (user !== null) {
      order.email = user.email
    }

    dispatch(authActions.addOrder(order))
    dispatch(cartActions.clearCart())

    // Отправляем заказ в общее облачное хранилище, чтобы он появился
    // у администратора на любом устройстве. Кэш localStorage уже обновлён
    // редьюсером addOrder, поэтому интерфейс не ждёт ответ сервера
    pushOrder(order)

    setIsSuccess(true)
    setError('')
  }

  return (
    <AnimatePresence>
      {isCartOpen ? (
        <div className="cart-drawer-root">
          <motion.div
            className="cart-overlay"
            onClick={handleClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          ></motion.div>

          <motion.aside
            className="cart-drawer"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3 }}
          >
            <div className="cart-drawer__header">
              <h2 className="cart-drawer__title">
                <ShoppingCart size={20} />
                {currentTexts.cartDrawer.title}
              </h2>

              <button
                type="button"
                className="cart-drawer__close"
                onClick={handleClose}
                aria-label={currentTexts.cartDrawer.close}
              >
                <X size={22} />
              </button>
            </div>

            {/* Показываем экран успешного заказа */}
            {isSuccess ? (
              <div className="cart-drawer__success">
                <CheckCircle2 size={52} />
                <h3>{currentTexts.cartDrawer.successTitle}</h3>
                <p>{currentTexts.cartDrawer.successText}</p>
                <button
                  type="button"
                  className="cart-drawer__continue"
                  onClick={handleClose}
                >
                  {currentTexts.cartDrawer.continue}
                </button>
              </div>
            ) : cartItems.length === 0 ? (
              /* Показываем пустую корзину */
              <div className="cart-drawer__empty">
                <ShoppingCart size={48} />
                <h3>{currentTexts.cartDrawer.empty}</h3>
                <p>{currentTexts.cartDrawer.emptyText}</p>
              </div>
            ) : (
              <div className="cart-drawer__body">
                <div className="cart-drawer__items">
                  {cartItems.map(function (item) {
                    return (
                      <div key={item.id} className="cart-item">
                        <DishImage
                          src={item.image || '/images/burger.jpg'}
                          fallback={item.fallback || '/images/burger.jpg'}
                          alt={item.title}
                          className="cart-item__image"
                        />

                        <div className="cart-item__info">
                          <h4 className="cart-item__title">{item.title}</h4>
                          <p className="cart-item__price">
                            {item.price} {currentTexts.currency}
                          </p>

                          <div className="cart-item__controls">
                            <button
                              type="button"
                              className="cart-item__button"
                              onClick={function () {
                                handleDecrease(item.id)
                              }}
                            >
                              <Minus size={15} />
                            </button>

                            <span className="cart-item__count">{item.count}</span>

                            <button
                              type="button"
                              className="cart-item__button"
                              onClick={function () {
                                handleIncrease(item.id)
                              }}
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="cart-item__remove"
                          title={currentTexts.cartDrawer.remove}
                          onClick={function () {
                            handleRemove(item.id)
                          }}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    )
                  })}
                </div>

                <div className="cart-drawer__total">
                  <span>{currentTexts.cartDrawer.total}</span>
                  <strong>
                    {totalPrice} {currentTexts.currency}
                  </strong>
                </div>

                <form className="cart-drawer__form" onSubmit={handleSubmit}>
                  <label className="cart-drawer__label">
                    {currentTexts.cartDrawer.name}
                    <input
                      type="text"
                      className="cart-drawer__input"
                      placeholder={currentTexts.cartDrawer.namePlaceholder}
                      value={name}
                      onChange={handleNameChange}
                    />
                  </label>

                  <label className="cart-drawer__label">
                    {currentTexts.cartDrawer.phone}
                    <input
                      type="tel"
                      className="cart-drawer__input"
                      placeholder={currentTexts.cartDrawer.phonePlaceholder}
                      value={phone}
                      onChange={handlePhoneChange}
                      maxLength={13}
                    />
                  </label>

                  <label className="cart-drawer__label">
                    {currentTexts.cartDrawer.method}
                    <select
                      className="cart-drawer__input"
                      value={method}
                      onChange={handleMethodChange}
                    >
                      <option value="delivery">
                        {currentTexts.cartDrawer.delivery}
                      </option>
                      <option value="booking">
                        {currentTexts.cartDrawer.booking}
                      </option>
                    </select>
                  </label>

                  {/* Поля даты и времени нужны только для брони столика */}
                  {method === 'booking' ? (
                    <div className="cart-drawer__row">
                      <label className="cart-drawer__label">
                        {currentTexts.cartDrawer.date}
                        <input
                          type="date"
                          className="cart-drawer__input"
                          value={date}
                          onChange={handleDateChange}
                        />
                      </label>

                      <label className="cart-drawer__label">
                        {currentTexts.cartDrawer.time}
                        <input
                          type="time"
                          className="cart-drawer__input"
                          value={time}
                          onChange={handleTimeChange}
                        />
                      </label>
                    </div>
                  ) : null}

                  {/* Показываем ошибку, если поля не заполнены */}
                  {error !== '' ? (
                    <p className="cart-drawer__error">{error}</p>
                  ) : null}

                  <button type="submit" className="cart-drawer__submit">
                    {currentTexts.cartDrawer.submit}
                  </button>
                </form>
              </div>
            )}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  )
}

export default CartDrawer