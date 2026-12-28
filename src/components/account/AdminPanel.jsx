import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Check, Trash2 } from 'lucide-react'
import {
  addProductOnServer,
  updateProductOnServer,
  deleteProductOnServer,
} from '../../store/productsSlice'
import { translations } from '../../data/translations'
import DishImage from '../home/DishImage'
import './AdminPanel.css'

// Список локальных фотографий, которые можно выбрать для нового блюда
const imageOptions = [
  { value: '/images/burger.jpg', label: 'Бургер' },
  { value: '/images/chicken.jpg', label: 'Курица' },
  { value: '/images/steak.jpg', label: 'Стейк' },
  { value: '/images/snacks.jpg', label: 'Закуски' },
  { value: '/images/sauce.jpg', label: 'Соус' },
  { value: '/images/drink.jpg', label: 'Напиток' },
  { value: '/images/combo.jpg', label: 'Комбо' },
]

// Админ-панель: добавление и удаление блюд
function AdminPanel() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём список блюд из хранилища Redux
  const products = useSelector((state) => state.products.items)

  // Берём признак того, что сейчас идёт запрос к серверу
  const isSaving = useSelector((state) => state.products.isSaving)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Состояния формы добавления нового блюда
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('signature')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('/images/burger.jpg')

  // Сообщение об успехе или ошибке при добавлении блюда
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  // Черновики новых цен: в них лежит то, что пользователь ввёл в поле цены блюда
  const [priceDrafts, setPriceDrafts] = useState({})

  // Берём категории без пункта «Все»
  const categories = currentTexts.categories.filter(function (item) {
    return item.key !== 'all'
  })

  // Функция находит перевод названия категории по её ключу
  function getCategoryTitle(categoryKey) {
    let result = categoryKey

    for (let i = 0; i < categories.length; i++) {
      if (categories[i].key === categoryKey) {
        result = categories[i].title
      }
    }

    return result
  }

  // Функция сохраняет введённое название блюда
  function handleNameChange(event) {
    setName(event.target.value)
  }

  // Функция сохраняет введённую цену блюда
  function handlePriceChange(event) {
    setPrice(event.target.value)
  }

  // Функция сохраняет выбранную категорию
  function handleCategoryChange(event) {
    setCategory(event.target.value)
  }

  // Функция сохраняет введённое описание блюда
  function handleDescriptionChange(event) {
    setDescription(event.target.value)
  }

  // Функция сохраняет выбранную картинку
  function handleImageChange(event) {
    setImage(event.target.value)
  }

  // Функция отправляет форму: делает POST-запрос на сервер и добавляет блюдо в каталог
  async function handleSubmit(event) {
    event.preventDefault()

    if (name.trim() === '' || price === '') {
      setMessage(currentTexts.accountPage.errorProduct)
      setIsError(true)
      return
    }

    // Собираем новое блюдо в том же формате, что и старые
    const newProduct = {
      id: Date.now(),
      name: {
        KG: name.trim(),
        RU: name.trim(),
        EN: name.trim(),
      },
      category: category,
      price: Number(price),
      weight: {
        KG: '250 г',
        RU: '250 г',
        EN: '250 g',
      },
      description: {
        KG: description,
        RU: description,
        EN: description,
      },
      ingredients: {
        KG: description,
        RU: description,
        EN: description,
      },
      image: image,
      fallback: image,
      rating: 4.5,
    }

    // Показываем, что данные отправляются на сервер
    setMessage(currentTexts.accountPage.saving)
    setIsError(false)

    try {
      // POST-запрос на сервер: ждём ответ, а если сервер упал - ловим ошибку
      await dispatch(addProductOnServer(newProduct)).unwrap()

      // очищаем форму после добавления
      setName('')
      setPrice('')
      setDescription('')
      setMessage(currentTexts.accountPage.added)
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }
  }

  // Функция запоминает новую цену блюда, пока пользователь её редактирует
  function handlePriceDraftChange(id, value) {
    setPriceDrafts({ ...priceDrafts, [id]: value })
  }

  // Функция отправляет новую цену блюда на сервер (PATCH-запрос)
  async function handleSavePrice(product) {
    const draft = priceDrafts[product.id]

    if (draft === undefined || draft === '' || Number(draft) <= 0) {
      setMessage(currentTexts.accountPage.errorProduct)
      setIsError(true)
      return
    }

    // Показываем, что данные отправляются на сервер
    setMessage(currentTexts.accountPage.saving)
    setIsError(false)

    try {
      // PATCH-запрос на сервер: меняем только цену блюда
      await dispatch(
        updateProductOnServer({ id: product.id, price: Number(draft) }),
      ).unwrap()

      // Убираем черновик, теперь цена снова берётся из каталога
      setPriceDrafts({ ...priceDrafts, [product.id]: undefined })
      setMessage(currentTexts.accountPage.updated)
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }
  }

  // Функция удаляет блюдо: делает DELETE-запрос на сервер и убирает блюдо из каталога
  async function handleDelete(id) {
    // Показываем, что данные отправляются на сервер
    setMessage(currentTexts.accountPage.saving)
    setIsError(false)

    try {
      // DELETE-запрос на сервер
      await dispatch(deleteProductOnServer(id)).unwrap()

      setMessage(currentTexts.accountPage.deleted)
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }
  }

  return (
    <div className="admin">
      <div className="admin__header">
        <h2>{currentTexts.accountPage.adminTitle}</h2>
        <p>{currentTexts.accountPage.adminSubtitle}</p>
      </div>

      <form className="admin__form" onSubmit={handleSubmit}>
        <h3 className="admin__section-title">
          {currentTexts.accountPage.addTitle}
        </h3>

        <div className="admin__row">
          <label className="admin__label">
            {currentTexts.accountPage.productName}
            <input
              type="text"
              className="admin__input"
              placeholder={currentTexts.accountPage.productNamePlaceholder}
              value={name}
              onChange={handleNameChange}
            />
          </label>

          <label className="admin__label">
            {currentTexts.accountPage.price}
            <input
              type="number"
              className="admin__input"
              min="1"
              value={price}
              onChange={handlePriceChange}
            />
          </label>
        </div>

        <div className="admin__row">
          <label className="admin__label">
            {currentTexts.accountPage.category}
            <select
              className="admin__input"
              value={category}
              onChange={handleCategoryChange}
            >
              {categories.map(function (item) {
                return (
                  <option key={item.key} value={item.key}>
                    {item.title}
                  </option>
                )
              })}
            </select>
          </label>

          <label className="admin__label">
            {currentTexts.accountPage.image}
            <select
              className="admin__input"
              value={image}
              onChange={handleImageChange}
            >
              {imageOptions.map(function (item) {
                return (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                )
              })}
            </select>
          </label>
        </div>

        <label className="admin__label">
          {currentTexts.accountPage.description}
          <textarea
            className="admin__textarea"
            rows="3"
            placeholder={currentTexts.accountPage.descriptionPlaceholder}
            value={description}
            onChange={handleDescriptionChange}
          ></textarea>
        </label>

        {/* Показываем сообщение об успехе или ошибке */}
        {message !== '' ? (
          <p className={isError === true ? 'admin__message admin__message_error' : 'admin__message'}>
            {message}
          </p>
        ) : null}

        <button type="submit" className="admin__submit" disabled={isSaving}>
          {isSaving
            ? currentTexts.accountPage.saving
            : currentTexts.accountPage.addButton}
        </button>
      </form>

      <h3 className="admin__section-title">
        {currentTexts.accountPage.productsTitle}
      </h3>

      <div className="admin__list">
        {products.map(function (product) {
          return (
            <div key={product.id} className="admin__item">
              <DishImage
                src={product.image}
                fallback={product.fallback}
                alt={product.name[language]}
                className="admin__item-image"
              />

              <div className="admin__item-info">
                <strong>{product.name[language]}</strong>
                <span>{getCategoryTitle(product.category)}</span>

                {/* Поле для изменения цены: новая цена уходит на сервер PATCH-запросом */}
                <div className="admin__price-edit">
                  <input
                    type="number"
                    className="admin__price-input"
                    min="1"
                    value={
                      priceDrafts[product.id] !== undefined
                        ? priceDrafts[product.id]
                        : product.price
                    }
                    onChange={function (event) {
                      handlePriceDraftChange(product.id, event.target.value)
                    }}
                  />
                  <span className="admin__item-price">
                    {currentTexts.currency}
                  </span>

                  <button
                    type="button"
                    className="admin__save"
                    title={currentTexts.accountPage.saveButton}
                    disabled={isSaving}
                    onClick={function () {
                      handleSavePrice(product)
                    }}
                  >
                    <Check size={16} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="admin__delete"
                title={currentTexts.accountPage.delete}
                disabled={isSaving}
                onClick={function () {
                  handleDelete(product.id)
                }}
              >
                <Trash2 size={17} />
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AdminPanel