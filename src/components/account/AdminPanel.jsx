import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  Trash2,
  LayoutDashboard,
  UtensilsCrossed,
  ShoppingBag,
  ClipboardList,
  Users,
  Wallet,
  LogOut,
  Search,
  Pencil,
  Plus,
  Sun,
  Moon,
  X,
} from 'lucide-react'
import {
  fetchProducts,
  addProductOnServer,
  updateProductFieldsOnServer,
  deleteProductOnServer,
} from '../../store/productsSlice'
import { authActions } from '../../store/authSlice'
import { uiActions } from '../../store/uiSlice'
import {
  fetchSharedData,
  setSharedOrderStatus,
} from '../../services/api'
import {
  loadCateringRequests,
  setCateringRequestStatus,
  removeCateringRequest,
} from '../../services/cateringRequests'
import { translations } from '../../data/translations'
import { compressImageFile } from '../../services/imageCompress'
import DishImage from '../home/DishImage'
import AdminDashboard from './AdminDashboard'
import './AdminPanel.css'

// Разделы бокового меню админки
const TABS = [
  { key: 'dashboard', icon: LayoutDashboard },
  { key: 'menu', icon: UtensilsCrossed },
  { key: 'orders', icon: ShoppingBag },
  { key: 'catering', icon: ClipboardList },
  { key: 'users', icon: Users },
  { key: 'finance', icon: Wallet },
]

// Статусы заказа
const ORDER_STATUSES = ['new', 'cooking', 'delivery', 'done', 'cancelled']

// Статусы заявок с формы «Кейтеринг и опт»
const CATERING_STATUSES = ['new', 'processing', 'done', 'cancelled']

// Доля себестоимости продуктов от реальной выручки (единственная реальная статья расходов)
const INGREDIENTS_SHARE = 0.55

// Языки интерфейса для кнопок переключения в шапке админки
const ADMIN_LANGUAGES = ['KG', 'RU', 'EN']

// Ключ localStorage для сохранения активной вкладки админ-панели
const ADMIN_TAB_KEY = 'prime_burger_admin_tab'

// Функция читает сохранённую вкладку из localStorage:
// при первом запуске возвращает дашборд
function loadAdminTab() {
  const saved = localStorage.getItem(ADMIN_TAB_KEY)

  // Проверяем, что сохранённая вкладка есть в списке TABS
  const validTabs = TABS.map(function (tab) {
    return tab.key
  })

  if (saved !== null && validTabs.includes(saved)) {
    return saved
  }

  return 'dashboard'
}

// Админ-панель: дашборд, меню и блюда, заказы, пользователи, финансы
function AdminPanel() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Переход между страницами приложения
  const navigate = useNavigate()

  // Берём список блюд из хранилища Redux
  const products = useSelector((state) => state.products.items)

  // Берём признак того, что сейчас идёт запрос к серверу
  const isSaving = useSelector((state) => state.products.isSaving)

  // Берём заказы и пользователей из хранилища Redux
  const orders = useSelector((state) => state.auth.orders)
  const users = useSelector((state) => state.auth.users)

  // Берём текущего пользователя (администратора) из хранилища Redux
  const currentUser = useSelector((state) => state.auth.user)

  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Берём текущую тему админ-панели из хранилища Redux (день / ночь).
  // Она независима от темы сайта
  const adminTheme = useSelector((state) => state.ui.adminTheme)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты админ-панели
  const adminTexts = currentTexts.admin

  // Активный раздел админ-панели: загружаем сохранённую вкладку из localStorage
  const [activeTab, setActiveTab] = useState(loadAdminTab)

  // Открыто ли модальное окно «Добавить блюдо»
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)

  // Заявки с формы «Кейтеринг и опт» (хранятся в localStorage)
  const [cateringRequests, setCateringRequests] = useState(loadCateringRequests)

  // Поиск по имени и email во вкладке «Пользователи»
  const [userSearchQuery, setUserSearchQuery] = useState('')

  // При открытии админ-панели загружаем актуальные общие данные из облака:
  // заказы и пользователей заменяем данными с других устройств, а блюда
  // всегда подгружаем из JSONBin.io и перезаписываем локальный кэш
  useEffect(function () {
    // GET .../latest: актуальные блюда, цены, названия и удалённые id
    dispatch(fetchProducts())

    fetchSharedData().then(function (sharedData) {
      if (sharedData === null) {
        return
      }

      // Кладём актуальные заказы и пользователей в Redux
      dispatch(authActions.setSharedData(sharedData))

      // Заявки кейтеринга берём из общего хранилища и сохраняем в кэш
      if (sharedData.cateringRequests.length > 0) {
        localStorage.setItem(
          'prime_burger_catering_requests',
          JSON.stringify(sharedData.cateringRequests),
        )
        setCateringRequests(sharedData.cateringRequests)
      }
    })
  }, [dispatch])

  // Функция перечитывает список заявок из localStorage
  function refreshCateringRequests() {
    setCateringRequests(loadCateringRequests())
  }

  // Функция меняет статус заказа: сразу в Redux и в общем облаке
  function handleOrderStatusChange(orderId, status) {
    dispatch(authActions.setOrderStatus({ id: orderId, status: status }))
    setSharedOrderStatus(orderId, status)
  }

  // Функция меняет статус заявки с формы кейтеринга
  function handleCateringStatusChange(id, status) {
    setCateringRequestStatus(id, status)
    refreshCateringRequests()
  }

  // Функция удаляет заявку с формы кейтеринга
  function handleCateringDelete(id) {
    removeCateringRequest(id)
    refreshCateringRequests()
  }

  // Состояния формы добавления нового блюда
  const [name, setName] = useState('')
  const [price, setPrice] = useState('')
  const [category, setCategory] = useState('signature')
  const [description, setDescription] = useState('')
  const [image, setImage] = useState('/images/burger.jpg')

  // Сообщение об успехе или ошибке при добавлении блюда
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)

  // Поиск и фильтр по категориям во вкладке «Меню и блюда»
  const [searchQuery, setSearchQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')

  // Блюдо, которое сейчас редактируют (null — окно закрыто)
  const [editingProduct, setEditingProduct] = useState(null)

  // Поля формы редактирования блюда
  const [editName, setEditName] = useState('')
  const [editPrice, setEditPrice] = useState('')
  const [editCategory, setEditCategory] = useState('signature')
  const [editDescription, setEditDescription] = useState('')
  const [editImage, setEditImage] = useState('/images/burger.jpg')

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

  // Функция выходит из аккаунта админа и возвращает на форму входа.
  // Полностью очищает ключи сессии (localStorage + sessionStorage),
  // чтобы при следующем визите в «Личном кабинете» открывалась
  // форма входа, а не админ-панель
  function handleLogout() {
    dispatch(authActions.logout())
    localStorage.removeItem('primeBurgerUser')
    sessionStorage.clear()
    navigate('/account')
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

  // Функция сохраняет введённую ссылку на фото блюда
  function handleImageChange(event) {
    setImage(event.target.value)
  }

  // Функция сжимает фото, выбранное с диска через canvas (до ширины 350px
  // и качества JPEG 0.55), и подставляет его в форму добавления: такая
  // строка Base64 весит не больше ~20 КБ и точно проходит в JSONBin.io
  async function handleAddFileChange(event) {
    const file = event.target.files[0]

    // Пользователь закрыл выбор файла без выбора
    if (file === undefined) {
      return
    }

    try {
      const compressedImage = await compressImageFile(file)
      setImage(compressedImage)
      setMessage('')
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }

    // Очищаем выбор: повторный выбор того же файла снова сработает
    event.target.value = ''
  }

  // То же сжатие фото для модального окна редактирования блюда
  async function handleEditFileChange(event) {
    const file = event.target.files[0]

    if (file === undefined) {
      return
    }

    try {
      const compressedImage = await compressImageFile(file)
      setEditImage(compressedImage)
      setMessage('')
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }

    event.target.value = ''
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

      // очищаем форму и закрываем модальное окно после добавления
      setName('')
      setPrice('')
      setDescription('')
      setCategory('signature')
      setImage('/images/burger.jpg')
      setIsAddModalOpen(false)
      setMessage(currentTexts.accountPage.added)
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

  // ===== Логика редактирования блюда (модальное окно) =====

  // Функция открывает окно редактирования и подставляет текущие данные блюда
  function openEditModal(product) {
    setEditingProduct(product)
    setEditName(product.name[language])
    setEditPrice(String(product.price))
    setEditCategory(product.category)
    setEditDescription(product.description[language])
    setEditImage(product.image)
  }

  // Функция закрывает окно редактирования
  function closeEditModal() {
    setEditingProduct(null)
  }

  // Функция сохраняет изменения блюда через PATCH-запрос к API
  async function handleSaveEdit(event) {
    event.preventDefault()

    if (editName.trim() === '' || editPrice === '') {
      setMessage(currentTexts.accountPage.errorProduct)
      setIsError(true)
      return
    }

    setMessage(currentTexts.accountPage.saving)
    setIsError(false)

    try {
      // PATCH-запрос: отправляем все изменённые поля блюда на сервер
      await dispatch(
        updateProductFieldsOnServer({
          id: editingProduct.id,
          changes: {
            name: {
              KG: editName.trim(),
              RU: editName.trim(),
              EN: editName.trim(),
            },
            price: Number(editPrice),
            category: editCategory,
            description: {
              KG: editDescription,
              RU: editDescription,
              EN: editDescription,
            },
            image: editImage,
          },
        }),
      ).unwrap()

      // Таблица обновляется автоматически: редьюсер меняет блюдо в хранилище
      closeEditModal()
      setMessage(currentTexts.accountPage.updated)
      setIsError(false)
    } catch {
      setMessage(currentTexts.accountPage.serverError)
      setIsError(true)
    }
  }

  // ===== Фильтрация блюд во вкладке «Меню и блюда» =====

  // Список блюд после поиска и фильтра по категории
  const filteredProducts = products.filter(function (product) {
    // Фильтр по категории
    if (categoryFilter !== 'all' && product.category !== categoryFilter) {
      return false
    }

    // Живой поиск по названию на любом из языков
    const query = searchQuery.trim().toLowerCase()

    if (query === '') {
      return true
    }

    return (
      product.name.RU.toLowerCase().includes(query) ||
      product.name.KG.toLowerCase().includes(query) ||
      product.name.EN.toLowerCase().includes(query)
    )
  })

  // ===== Аналитика для вкладок «Заказы», «Пользователи» и «Финансы» =====

  // Список пользователей для таблицы: реальные зарегистрированные аккаунты
  // плюс сам администратор, если его ещё нет в списке
  const usersForTable = users.slice()

  if (currentUser !== null) {
    let hasAdmin = false

    for (let i = 0; i < usersForTable.length; i++) {
      if (usersForTable[i].email === currentUser.email) {
        hasAdmin = true
      }
    }

    if (hasAdmin === false) {
      usersForTable.unshift({
        email: currentUser.email,
        name: adminTexts.users.adminName,
        phone: '',
        role: 'admin',
        registeredAt: '',
      })
    }
  }

  // Список пользователей после живого поиска по имени и email
  const filteredUsers = usersForTable.filter(function (user) {
    const query = userSearchQuery.trim().toLowerCase()

    if (query === '') {
      return true
    }

    const name = user.name === undefined || user.name === null ? '' : user.name
    const email = user.email === undefined || user.email === null ? '' : user.email

    return (
      name.toLowerCase().includes(query) || email.toLowerCase().includes(query)
    )
  })

  // Считает количество заказов пользователя по его email
  function countUserOrders(userEmail) {
    let count = 0

    for (let i = 0; i < orders.length; i++) {
      if (orders[i].email === userEmail) {
        count = count + 1
      }
    }

    return count
  }

  // Формирует список последних 6 месяцев для финансового отчёта
  function buildFinanceMonths() {
    const now = new Date()
    const months = []

    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1)
      months.push({
        year: date.getFullYear(),
        month: date.getMonth(),
        label: date.toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU', {
          month: 'long',
          year: '2-digit',
        }),
      })
    }

    return months
  }

  // Форматирует дату операции для списка реальных операций
  function formatDate(value) {
    const date = new Date(value)

    if (isNaN(date.getTime())) {
      return String(value)
    }

    return date.toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })
  }

  // Финансовый отчёт по месяцам, посчитанный из реальных заказов.
  // Единственная статья расходов — себестоимость продуктов, которая
  // считается как процент от реальной выручки каждого месяца.
  const financeMonths = buildFinanceMonths()

  const financeRows = financeMonths.map(function (month) {
    // Реальные заказы этого месяца
    const monthOrders = orders.filter(function (order) {
      const orderDate = new Date(Number(order.id) || Date.now())
      return (
        orderDate.getFullYear() === month.year &&
        orderDate.getMonth() === month.month
      )
    })

    // Реальная выручка: доставка и самовывоз отдельно
    let deliveryRevenue = 0
    let pickupRevenue = 0

    for (let i = 0; i < monthOrders.length; i++) {
      const total = Number(monthOrders[i].total) || 0

      if (monthOrders[i].method === 'booking') {
        pickupRevenue = pickupRevenue + total
      } else {
        deliveryRevenue = deliveryRevenue + total
      }
    }

    const revenue = deliveryRevenue + pickupRevenue
    const ingredients = Math.round(revenue * INGREDIENTS_SHARE)
    const net = revenue - ingredients

    return {
      label: month.label,
      ordersCount: monthOrders.length,
      deliveryRevenue: deliveryRevenue,
      pickupRevenue: pickupRevenue,
      ingredients: ingredients,
      net: net,
    }
  })

  // Сводные показатели за всё время: только реальные данные
  const financeTotalRevenue = orders.reduce(function (sum, order) {
    return sum + (Number(order.total) || 0)
  }, 0)

  const financeTotalIngredients = Math.round(financeTotalRevenue * INGREDIENTS_SHARE)
  const financeTotalProfit = financeTotalRevenue - financeTotalIngredients

  // Список реальных операций: каждый заказ и принятая заявка кейтеринга.
  // У заявок кейтеринга нет суммы, поэтому в отчёте они идут как операции без суммы.
  const financeOperations = orders.map(function (order) {
    return {
      key: 'order-' + order.id,
      type: adminTexts.finance.opOrder,
      title: order.customerName,
      date: order.createdAt || '',
      amount: Number(order.total) || 0,
      income: true,
    }
  })

  for (let i = 0; i < cateringRequests.length; i++) {
    financeOperations.push({
      key: 'catering-' + cateringRequests[i].id,
      type: adminTexts.finance.opCatering,
      title: cateringRequests[i].name,
      date: cateringRequests[i].createdAt || '',
      amount: 0,
      income: false,
    })
  }

  // Операция с себестоимостью продуктов: процент от реальной выручки
  financeOperations.push({
    key: 'ingredients',
    type: adminTexts.finance.opIngredients,
    title: adminTexts.finance.opIngredientsNote,
    date: '',
    amount: financeTotalIngredients,
    income: false,
  })

  // Форматирование суммы с валютой
  function formatMoney(value) {
    return value.toLocaleString('ru-RU') + ' ' + currentTexts.currency
  }

  // Форматирование номера заказа: последние цифры id
  function formatOrderNumber(order) {
    return '#' + String(order.id).slice(-6)
  }

  // Форматирование состава заказа в одну строку
  function formatOrderItems(order) {
    if (Array.isArray(order.items) === false) {
      return '—'
    }

    return order.items
      .map(function (item) {
        return item.title + ' × ' + item.count
      })
      .join(', ')
  }

  // Форматирование даты регистрации пользователя
  function formatRegisteredAt(user) {
    return user.registeredAt || '—'
  }

  // Роль пользователя: админ или обычный пользователь
  function getUserRole(user) {
    if (user.email === 'admin@gmail.com' || user.role === 'admin') {
      return adminTexts.users.roleAdmin
    }
    return adminTexts.users.roleUser
  }

  // Инициалы для аватара пользователя: защита от пустого имени
  function getUserInitials(user) {
    const userName =
      user.name === undefined || user.name === null || user.name === ''
        ? user.email.slice(0, 2).toUpperCase()
        : user.name.trim()

    const parts = userName.split(' ')

    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase()
    }

    return userName.slice(0, 2).toUpperCase()
  }

  return (
    <div className="admin">
      {/* Боковое меню навигации админки */}
      <aside className="admin__sidebar">
        <div className="admin__brand">
          <span className="admin__brand-logo">PB</span>
          <div className="admin__brand-text">
            <strong>Prime Burger</strong>
            <span>{adminTexts.brand}</span>
          </div>
        </div>

        <nav className="admin__nav">
          {TABS.map(function (tab) {
            const Icon = tab.icon
            return (
              <button
                key={tab.key}
                type="button"
                className={
                  activeTab === tab.key
                    ? 'admin__nav-item admin__nav-item_active'
                    : 'admin__nav-item'
                }
                onClick={function () {
                  setActiveTab(tab.key)
                  // Сохраняем выбранную вкладку в localStorage
                  localStorage.setItem(ADMIN_TAB_KEY, tab.key)
                }}
              >
                <Icon size={18} />
                <span>{adminTexts.nav[tab.key]}</span>
              </button>
            )
          })}
        </nav>

        <button type="button" className="admin__logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>{adminTexts.logout}</span>
        </button>
      </aside>

      {/* Основная область админки */}
      <div className="admin__main">
      {/* Верхняя шапка админ-панели: заголовок, переключатели темы и языка, выход */}
      <header className="admin__topbar">
        <div className="admin__topbar-titles">
          <h2 className="admin__title">{adminTexts.tabs[activeTab].title}</h2>
          <p className="admin__subtitle">{adminTexts.tabs[activeTab].subtitle}</p>
        </div>

        <div className="admin__topbar-controls">
          {/* Переключатель темы админ-панели: день / ночь, независим от темы сайта */}
          <button
            type="button"
            className="admin__control"
            onClick={function () {
              dispatch(uiActions.toggleAdminTheme())
            }}
            title={
              adminTheme === 'dark' ? currentTexts.night : currentTexts.day
            }
          >
            {adminTheme === 'dark' ? <Moon size={17} /> : <Sun size={17} />}
            <span>{adminTheme === 'dark' ? currentTexts.night : currentTexts.day}</span>
          </button>

          {/* Переключатель языка: KG / RU / EN, подключён к Redux */}
          <div className="admin__lang">
            {ADMIN_LANGUAGES.map(function (code) {
              return (
                <button
                  key={code}
                  type="button"
                  className={
                    language === code
                      ? 'admin__lang-button admin__lang-button_active'
                      : 'admin__lang-button'
                  }
                  onClick={function () {
                    dispatch(uiActions.setLanguage(code))
                  }}
                >
                  {code}
                </button>
              )
            })}
          </div>
        </div>
      </header>

          {/* Раздел 1: Дашборд (Аналитика) */}
        {activeTab === 'dashboard' ? (
          <AdminDashboard
            t={adminTexts}
            currency={currentTexts.currency}
            products={products}
            orders={orders}
            cateringRequests={cateringRequests}
            users={usersForTable}
            language={language}
          />
        ) : null}

        {/* Раздел 2: Меню и блюда (CRUD + поиск и редактирование) */}
        {activeTab === 'menu' ? (
          <div className="admin__panel">
            {/* Кнопка открытия модального окна добавления нового блюда */}
            <button
              type="button"
              className="admin__add-button"
              onClick={function () {
                setIsAddModalOpen(true)
              }}
            >
              <Plus size={18} />
              <span>{currentTexts.accountPage.addTitle}</span>
            </button>

            {/* Показываем сообщение об успехе или ошибке */}
            {message !== '' ? (
              <p className={isError === true ? 'admin__message admin__message_error' : 'admin__message'}>
                {message}
              </p>
            ) : null}

            <h3 className="admin__section-title">
              {currentTexts.accountPage.productsTitle}
            </h3>

            {/* Живой поиск и фильтр по категории */}
            <div className="admin__toolbar">
              <div className="admin__search">
                <Search size={17} />
                <input
                  type="text"
                  className="admin__search-input"
                  placeholder={adminTexts.menu.searchPlaceholder}
                  value={searchQuery}
                  onChange={function (event) {
                    setSearchQuery(event.target.value)
                  }}
                />
              </div>

              <select
                className="admin__select"
                value={categoryFilter}
                onChange={function (event) {
                  setCategoryFilter(event.target.value)
                }}
              >
                <option value="all">{adminTexts.menu.allCategories}</option>
                {categories.map(function (item) {
                  return (
                    <option key={item.key} value={item.key}>
                      {item.title}
                    </option>
                  )
                })}
              </select>
            </div>

            {/* Таблица блюд */}
            {filteredProducts.length === 0 ? (
              <div className="admin__empty">
                <Search size={36} />
                <h3>{adminTexts.menu.noResults}</h3>
              </div>
            ) : (
              <div className="admin__table admin__table_dishes">
                <div className="admin__table-head">
                  <span></span>
                  <span>{adminTexts.menu.dish}</span>
                  <span>{adminTexts.menu.category}</span>
                  <span>{adminTexts.menu.price}</span>
                  <span>{adminTexts.menu.description}</span>
                  <span>{adminTexts.menu.actions}</span>
                </div>

                {filteredProducts.map(function (product) {
                  return (
                    <div key={product.id} className="admin__table-row admin__dish-row">
                      <span data-label="">
                        <DishImage
                          src={product.image}
                          fallback={product.fallback}
                          alt={product.name[language]}
                          className="admin__dish-image"
                        />
                      </span>
                      <span data-label={adminTexts.menu.dish}>
                        <strong>{product.name[language]}</strong>
                      </span>
                      <span data-label={adminTexts.menu.category}>
                        {getCategoryTitle(product.category)}
                      </span>
                      <span data-label={adminTexts.menu.price}>
                        <strong>{product.price}</strong> {currentTexts.currency}
                      </span>
                      <span data-label={adminTexts.menu.description} className="admin__dish-description">
                        {product.description[language]}
                      </span>
                      <span data-label={adminTexts.menu.actions} className="admin__dish-actions">
                        <button
                          type="button"
                          className="admin__icon-button"
                          title={adminTexts.menu.edit}
                          onClick={function () {
                            openEditModal(product)
                          }}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          className="admin__icon-button admin__icon-button_danger"
                          title={currentTexts.accountPage.delete}
                          disabled={isSaving}
                          onClick={function () {
                            handleDelete(product.id)
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* Раздел 3: Все заказы */}
        {activeTab === 'orders' ? (
          <div className="admin__panel">
            {orders.length === 0 ? (
              <div className="admin__empty">
                <ShoppingBag size={40} />
                <h3>{adminTexts.orders.empty}</h3>
                <p>{adminTexts.orders.emptyText}</p>
              </div>
            ) : (
              <div className="admin__table admin__table_orders">
                <div className="admin__table-head">
                  <span>{adminTexts.orders.number}</span>
                  <span>{adminTexts.orders.customer}</span>
                  <span>{adminTexts.orders.phone}</span>
                  <span>{adminTexts.orders.items}</span>
                  <span>{adminTexts.orders.total}</span>
                  <span>{adminTexts.orders.method}</span>
                  <span>{adminTexts.orders.status}</span>
                </div>

                {orders.map(function (order) {
                  const methodText =
                    order.method === 'booking'
                      ? currentTexts.cartDrawer.booking
                      : currentTexts.cartDrawer.delivery

                  return (
                    <div key={order.id} className="admin__table-row">
                      <span data-label={adminTexts.orders.number}>
                        <strong>{formatOrderNumber(order)}</strong>
                      </span>
                      <span data-label={adminTexts.orders.customer}>
                        {order.customerName}
                      </span>
                      <span data-label={adminTexts.orders.phone}>{order.phone}</span>
                      <span data-label={adminTexts.orders.items} className="admin__order-items">
                        {formatOrderItems(order)}
                      </span>
                      <span data-label={adminTexts.orders.total}>
                        <strong>
                          {order.total} {currentTexts.currency}
                        </strong>
                      </span>
                      <span data-label={adminTexts.orders.method}>{methodText}</span>
                      <span data-label={adminTexts.orders.status}>
                        {/* Выпадающий список смены статуса заказа */}
                        <select
                          className={
                            'admin__status admin__status_' + (order.status || 'new')
                          }
                          value={order.status || 'new'}
                          onChange={function (event) {
                            handleOrderStatusChange(order.id, event.target.value)
                          }}
                        >
                          {ORDER_STATUSES.map(function (statusKey) {
                            return (
                              <option key={statusKey} value={statusKey}>
                                {adminTexts.orders.statuses[statusKey]}
                              </option>
                            )
                          })}
                        </select>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* Раздел 4: Заявки с формы «Кейтеринг и опт» */}
        {activeTab === 'catering' ? (
          <div className="admin__panel">
            {cateringRequests.length === 0 ? (
              <div className="admin__empty">
                <ClipboardList size={40} />
                <h3>{adminTexts.catering.empty}</h3>
                <p>{adminTexts.catering.emptyText}</p>
              </div>
            ) : (
              <div className="admin__table admin__table_orders">
                <div className="admin__table-head">
                  <span>{adminTexts.catering.number}</span>
                  <span>{adminTexts.catering.customer}</span>
                  <span>{adminTexts.catering.phone}</span>
                  <span>{adminTexts.catering.comment}</span>
                  <span>{adminTexts.catering.date}</span>
                  <span>{adminTexts.catering.status}</span>
                  <span>{adminTexts.catering.actions}</span>
                </div>

                {cateringRequests.map(function (request) {
                  return (
                    <div key={request.id} className="admin__table-row">
                      <span data-label={adminTexts.catering.number}>
                        <strong>{formatOrderNumber(request)}</strong>
                      </span>
                      <span data-label={adminTexts.catering.customer}>
                        {request.name}
                      </span>
                      <span data-label={adminTexts.catering.phone}>
                        {request.phone}
                      </span>
                      <span data-label={adminTexts.catering.comment} className="admin__order-items">
                        {request.comment || '—'}
                      </span>
                      <span data-label={adminTexts.catering.date}>
                        {request.createdAt}
                      </span>
                      <span data-label={adminTexts.catering.status}>
                        {/* Выпадающий список смены статуса заявки */}
                        <select
                          className={
                            'admin__status admin__status_' + (request.status || 'new')
                          }
                          value={request.status || 'new'}
                          onChange={function (event) {
                            handleCateringStatusChange(request.id, event.target.value)
                          }}
                        >
                          {CATERING_STATUSES.map(function (statusKey) {
                            return (
                              <option key={statusKey} value={statusKey}>
                                {adminTexts.catering.statuses[statusKey]}
                              </option>
                            )
                          })}
                        </select>
                      </span>
                      <span data-label={adminTexts.catering.actions} className="admin__dish-actions">
                        <button
                          type="button"
                          className="admin__icon-button admin__icon-button_danger"
                          title={adminTexts.catering.delete}
                          onClick={function () {
                            handleCateringDelete(request.id)
                          }}
                        >
                          <Trash2 size={16} />
                        </button>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* Раздел 5: Пользователи */}
        {activeTab === 'users' ? (
          <div className="admin__panel">
            {/* Живой поиск по имени и email пользователя */}
            <div className="admin__toolbar">
              <div className="admin__search">
                <Search size={17} />
                <input
                  type="text"
                  className="admin__search-input"
                  placeholder={adminTexts.users.searchPlaceholder}
                  value={userSearchQuery}
                  onChange={function (event) {
                    setUserSearchQuery(event.target.value)
                  }}
                />
              </div>
            </div>

            {usersForTable.length === 0 ? (
              <div className="admin__empty">
                <Users size={40} />
                <h3>{adminTexts.users.empty}</h3>
                <p>{adminTexts.users.emptyText}</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="admin__empty">
                <Search size={40} />
                <h3>{adminTexts.menu.noResults}</h3>
              </div>
            ) : (
              <div className="admin__table admin__table_users">
                <div className="admin__table-head">
                  <span>{adminTexts.users.name}</span>
                  <span>{adminTexts.users.email}</span>
                  <span>{adminTexts.users.phone}</span>
                  <span>{adminTexts.users.role}</span>
                  <span>{adminTexts.users.registeredAt}</span>
                  <span>{adminTexts.users.ordersCount}</span>
                </div>

                {filteredUsers.map(function (user) {
                  return (
                    <div key={user.email} className="admin__table-row">
                      <span data-label={adminTexts.users.name} className="admin__user-cell">
                        <span className="admin__avatar">{getUserInitials(user)}</span>
                        <strong>{user.name}</strong>
                      </span>
                      <span data-label={adminTexts.users.email}>{user.email}</span>
                      <span data-label={adminTexts.users.phone}>
                        {user.phone || '—'}
                      </span>
                      <span data-label={adminTexts.users.role}>
                        <span
                          className={
                            getUserRole(user) === adminTexts.users.roleAdmin
                              ? 'admin__role admin__role_admin'
                              : 'admin__role'
                          }
                        >
                          {getUserRole(user)}
                        </span>
                      </span>
                      <span data-label={adminTexts.users.registeredAt}>
                        {formatRegisteredAt(user)}
                      </span>
                      <span data-label={adminTexts.users.ordersCount}>
                        <strong>{countUserOrders(user.email)}</strong>
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}

        {/* Раздел 6: Финансы (Отчёт: Прибыль и убытки) */}
        {activeTab === 'finance' ? (
          <div className="admin__panel">
            {/* Три сводные карточки: только реальные данные */}
            <div className="admin__finance">
              <article className="admin__finance-card">
                <p>{adminTexts.finance.income}</p>
                <strong>{formatMoney(financeTotalRevenue)}</strong>
              </article>

              <article className="admin__finance-card admin__finance-card_expenses">
                <p>{adminTexts.finance.expenses}</p>
                <strong>{formatMoney(financeTotalIngredients)}</strong>
              </article>

              <article
                className={
                  financeTotalProfit >= 0
                    ? 'admin__finance-card admin__finance-card_profit'
                    : 'admin__finance-card admin__finance-card_loss'
                }
              >
                <p>{adminTexts.finance.profit}</p>
                <strong>{formatMoney(financeTotalProfit)}</strong>
              </article>
            </div>

            {/* Таблица финансового отчёта по месяцам и статьям */}
            <h3 className="admin__section-title">{adminTexts.finance.reportTitle}</h3>

            <div className="admin__table admin__table_finance">
              <div className="admin__table-head">
                <span>{adminTexts.finance.month}</span>
                <span>{adminTexts.finance.orders}</span>
                <span>{adminTexts.finance.deliveryRevenue}</span>
                <span>{adminTexts.finance.pickupRevenue}</span>
                <span>{adminTexts.finance.ingredients}</span>
                <span>{adminTexts.finance.net}</span>
              </div>

              {financeRows.map(function (row) {
                return (
                  <div key={row.label} className="admin__table-row">
                    <span data-label={adminTexts.finance.month}>
                      <strong>{row.label}</strong>
                    </span>
                    <span data-label={adminTexts.finance.orders}>
                      {row.ordersCount}
                    </span>
                    <span data-label={adminTexts.finance.deliveryRevenue}>
                      {formatMoney(row.deliveryRevenue)}
                    </span>
                    <span data-label={adminTexts.finance.pickupRevenue}>
                      {formatMoney(row.pickupRevenue)}
                    </span>
                    <span data-label={adminTexts.finance.ingredients}>
                      −{formatMoney(row.ingredients)}
                    </span>
                    <span
                      data-label={adminTexts.finance.net}
                      className={
                        row.net >= 0
                          ? 'admin__net admin__net_positive'
                          : 'admin__net admin__net_negative'
                      }
                    >
                      <strong>{formatMoney(row.net)}</strong>
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Список реальных операций: каждый заказ и принятая заявка кейтеринга */}
            <h3 className="admin__section-title">{adminTexts.finance.operationsTitle}</h3>

            {financeOperations.length === 0 ? (
              <p className="admin__empty">{adminTexts.finance.emptyOperations}</p>
            ) : (
              <div className="admin__table admin__table_operations">
                <div className="admin__table-head">
                  <span>{adminTexts.finance.opType}</span>
                  <span>{adminTexts.finance.opTitle}</span>
                  <span>{adminTexts.finance.opDate}</span>
                  <span>{adminTexts.finance.opAmount}</span>
                </div>

                {financeOperations.map(function (operation) {
                  return (
                    <div key={operation.key} className="admin__table-row">
                      <span data-label={adminTexts.finance.opType}>
                        <strong>{operation.type}</strong>
                      </span>
                      <span data-label={adminTexts.finance.opTitle}>
                        {operation.title}
                      </span>
                      <span data-label={adminTexts.finance.opDate}>
                        {operation.date !== '' ? formatDate(operation.date) : '—'}
                      </span>
                      <span
                        data-label={adminTexts.finance.opAmount}
                        className={
                          operation.income === true
                            ? 'admin__net admin__net_positive'
                            : 'admin__net admin__net_negative'
                        }
                      >
                        {operation.amount === 0
                          ? '—'
                          : (operation.income === true ? '+' : '−') +
                            formatMoney(operation.amount)}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {/* Модальное окно редактирования блюда */}
      {editingProduct !== null ? (
        <div className="admin__modal-overlay" onClick={closeEditModal}>
          <form
            className="admin__modal"
            onSubmit={handleSaveEdit}
            onClick={function (event) {
              event.stopPropagation()
            }}
          >
            <div className="admin__modal-head">
              <h3>{adminTexts.menu.editTitle}</h3>
              <button
                type="button"
                className="admin__modal-close"
                onClick={closeEditModal}
              >
                <X size={20} />
              </button>
            </div>

            <div className="admin__row">
              <label className="admin__label">
                {currentTexts.accountPage.productName}
                <input
                  type="text"
                  className="admin__input"
                  value={editName}
                  onChange={function (event) {
                    setEditName(event.target.value)
                  }}
                />
              </label>

              <label className="admin__label">
                {currentTexts.accountPage.price}
                <input
                  type="number"
                  className="admin__input"
                  min="1"
                  value={editPrice}
                  onChange={function (event) {
                    setEditPrice(event.target.value)
                  }}
                />
              </label>
            </div>

            <div className="admin__row">
              <label className="admin__label">
                {currentTexts.accountPage.category}
                <select
                  className="admin__input"
                  value={editCategory}
                  onChange={function (event) {
                    setEditCategory(event.target.value)
                  }}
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

              {/* Фото с диска в редактировании: сжимается через canvas */}
              <label className="admin__label">
                {currentTexts.accountPage.imageFile}
                <input
                  type="file"
                  accept="image/*"
                  className="admin__file-input"
                  onChange={handleEditFileChange}
                />
              </label>

              {/* Превью сжатого фото или ручная ссылка на картинку */}
              {editImage.startsWith('data:') === true ? (
                <div className="admin__label">
                  {adminTexts.menu.editImage}
                  <img
                    src={editImage}
                    alt={editName}
                    className="admin__image-preview"
                  />
                </div>
              ) : (
                <label className="admin__label">
                  {adminTexts.menu.editImage}
                  <input
                    type="text"
                    className="admin__input"
                    placeholder="/images/burger.jpg"
                    value={editImage}
                    onChange={function (event) {
                      setEditImage(event.target.value)
                    }}
                  />
                </label>
              )}
            </div>

            <label className="admin__label">
              {currentTexts.accountPage.description}
              <textarea
                className="admin__textarea"
                rows="3"
                value={editDescription}
                onChange={function (event) {
                  setEditDescription(event.target.value)
                }}
              ></textarea>
            </label>

            <div className="admin__modal-actions">
              <button
                type="button"
                className="admin__modal-cancel"
                onClick={closeEditModal}
              >
                {adminTexts.menu.cancel}
              </button>
              <button
                type="submit"
                className="admin__submit"
                disabled={isSaving}
              >
                {isSaving
                  ? currentTexts.accountPage.saving
                  : adminTexts.menu.saveChanges}
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {/* Модальное окно добавления нового блюда */}
      {isAddModalOpen === true ? (
        <div
          className="admin__modal-overlay"
          onClick={function () {
            setIsAddModalOpen(false)
          }}
        >
          <form
            className="admin__modal"
            onSubmit={handleSubmit}
            onClick={function (event) {
              event.stopPropagation()
            }}
          >
            <div className="admin__modal-head">
              <h3>{currentTexts.accountPage.addTitle}</h3>
              <button
                type="button"
                className="admin__modal-close"
                onClick={function () {
                  setIsAddModalOpen(false)
                }}
              >
                <X size={20} />
              </button>
            </div>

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

              {/* Фото с диска: автоматически сжимается через canvas */}
              <label className="admin__label">
                {currentTexts.accountPage.imageFile}
                <input
                  type="file"
                  accept="image/*"
                  className="admin__file-input"
                  onChange={handleAddFileChange}
                />
              </label>

              {/* Если фото прикреплено с диска, показываем превью сжатого
                  изображения; иначе даём вставить ссылку на фото вручную */}
              {image.startsWith('data:') === true ? (
                <div className="admin__label">
                  {currentTexts.accountPage.imageLink}
                  <img
                    src={image}
                    alt={name}
                    className="admin__image-preview"
                  />
                </div>
              ) : (
                <label className="admin__label">
                  {currentTexts.accountPage.imageLink}
                  <input
                    type="text"
                    className="admin__input"
                    placeholder="/images/burger.jpg"
                    value={image}
                    onChange={handleImageChange}
                  />
                </label>
              )}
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

            {/* Сообщение об ошибке внутри модального окна */}
            {isError === true && message !== '' ? (
              <p className="admin__message admin__message_error">{message}</p>
            ) : null}

            {/* Чёткий отступ между описанием и кнопкой: margin-top + gap */}
            <div className="admin__modal-actions admin__modal-actions_add">
              <button
                type="button"
                className="admin__modal-cancel"
                onClick={function () {
                  setIsAddModalOpen(false)
                }}
              >
                {adminTexts.menu.cancel}
              </button>
              <button
                type="submit"
                className="admin__submit"
                disabled={isSaving}
              >
                {isSaving
                  ? currentTexts.accountPage.saving
                  : currentTexts.accountPage.addButton}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  )
}

export default AdminPanel
