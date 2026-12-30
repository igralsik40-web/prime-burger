import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { Search, Store, RotateCcw } from 'lucide-react'
import { translations } from '../data/translations'
import RetailCard from '../components/retail/RetailCard'
import './RetailPage.css'

// Фотографии фасадов и интерьеров зданий ресторанов (6 филиалов)
const branchImages = [
  'https://avatars.mds.yandex.net/get-altay/14784035/2a000001978014bb358f7327fcb6af7b3c16/orig',
  'https://img09.rl0.ru/afisha/e1500x-i/daily.afisha.ru/uploads/images/0/57/057e938d03294cc5a955b4e6bc5c92e1.jpg',
  'https://addawards.ru/upload/iblock/5b1/img_1932.jpg',
  'https://avatars.mds.yandex.net/i?id=09617e4a5cd86a61d6c4de8dc1f93665126a6df4-9213930-images-thumbs&ref=rim&n=33&w=338&h=225',
  'https://i.pinimg.com/originals/29/42/03/29420359ecd22ffdee3e48dde00994ed.jpg',
  'https://avatars.mds.yandex.net/i?id=d4cd4371aa2e55a5d2d36c5c32254b8b_l-16331150-images-thumbs&n=13',
]

// Форматы бургерных для вкладок фильтра
const FORMAT_KEYS = ['all', 'grill', 'family', 'express']

// Ценовые фильтры по среднему чеку
const PRICE_KEYS = ['all', 'low', 'mid', 'high']

// Функция проверяет, попадает ли средний чек в выбранный диапазон
function matchesPrice(avgCheck, priceKey) {
  if (priceKey === 'low') {
    return avgCheck < 500
  }
  if (priceKey === 'mid') {
    return avgCheck >= 500 && avgCheck <= 700
  }
  if (priceKey === 'high') {
    return avgCheck > 700
  }
  return true
}

// Страница «Наши бургерные» с поиском, вкладками и фильтром по цене
function RetailPage() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты и список филиалов страницы «Наши бургерные»
  const text = currentTexts.retail

  // Живой поиск по названию или адресу
  const [searchQuery, setSearchQuery] = useState('')

  // Активная вкладка формата бургерной
  const [activeFormat, setActiveFormat] = useState('all')

  // Активный ценовой фильтр
  const [activePrice, setActivePrice] = useState('all')

  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  // Список филиалов после поиска, вкладки формата и фильтра по цене
  const filteredBranches = text.branches.filter(function (branch) {
    // Фильтр по формату бургерной
    if (activeFormat !== 'all' && branch.format !== activeFormat) {
      return false
    }

    // Фильтр по среднему чеку
    if (matchesPrice(branch.avgCheck, activePrice) === false) {
      return false
    }

    // Живой поиск по названию и адресу
    const query = searchQuery.trim().toLowerCase()

    if (query === '') {
      return true
    }

    return (
      branch.name.toLowerCase().includes(query) ||
      branch.address.toLowerCase().includes(query)
    )
  })

  // Функция сбрасывает все фильтры к исходному состоянию
  function handleResetFilters() {
    setSearchQuery('')
    setActiveFormat('all')
    setActivePrice('all')
  }

  return (
    <div className="retail-page">
      <section className="retail-hero">
        <div className="retail-hero__container">
          <span className="retail-hero__badge">
            <Store size={16} />
            {text.badge}
          </span>
          <h1 className="retail-hero__title">{text.title}</h1>
          <p className="retail-hero__subtitle">{text.subtitle}</p>
        </div>
      </section>

      <section className="retail-list">
        {/* Панель поиска и фильтров */}
        <div className="retail-filters">
          <div className="retail-filters__search">
            <Search size={17} />
            <input
              type="text"
              className="retail-filters__search-input"
              placeholder={text.searchPlaceholder}
              value={searchQuery}
              onChange={function (event) {
                setSearchQuery(event.target.value)
              }}
            />
          </div>

          <div className="retail-filters__row">
            {/* Вкладки форматов бургерных */}
            <div className="retail-filters__tabs">
              {FORMAT_KEYS.map(function (formatKey) {
                return (
                  <button
                    key={formatKey}
                    type="button"
                    className={
                      activeFormat === formatKey
                        ? 'retail-filters__tab retail-filters__tab_active'
                        : 'retail-filters__tab'
                    }
                    onClick={function () {
                      setActiveFormat(formatKey)
                    }}
                  >
                    {text.formats[formatKey]}
                  </button>
                )
              })}
            </div>

            {/* Фильтр по среднему чеку */}
            <select
              className="retail-filters__select"
              value={activePrice}
              onChange={function (event) {
                setActivePrice(event.target.value)
              }}
            >
              {PRICE_KEYS.map(function (priceKey) {
                return (
                  <option key={priceKey} value={priceKey}>
                    {text.priceFilters[priceKey]}
                  </option>
                )
              })}
            </select>

            {/* Кнопка сброса всех фильтров */}
            <button
              type="button"
              className="retail-filters__reset"
              onClick={handleResetFilters}
            >
              <RotateCcw size={15} />
              {text.reset}
            </button>
          </div>
        </div>

        {/* Сетка карточек филиалов */}
        {filteredBranches.length === 0 ? (
          <div className="retail-list__empty">
            <Search size={36} />
            <p>{text.noResults}</p>
          </div>
        ) : (
          <div className="retail-list__grid">
            {filteredBranches.map(function (branch, index) {
              // Берём картинку с бургером по номеру филиала
              let image = branchImages[(branch.id - 1) % branchImages.length]

              return (
                <motion.div
                  key={branch.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                >
                  <RetailCard branch={branch} image={image} />
                </motion.div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

export default RetailPage
