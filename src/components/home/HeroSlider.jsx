import { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { translations } from '../../data/translations'
import './HeroSlider.css'

// Локальные фотографии для трёх слайдов слайдера
const slideImages = [
  '/images/burger.jpg',
  '/images/steak.jpg',
  '/images/combo.jpg',
]

// Главный слайдер с бургерами: сам переключает слайды и показывает стрелки с точками
function HeroSlider() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты слайдов для текущего языка
  const slides = currentTexts.hero.slides

  // Номер слайда, который показан сейчас
  const [currentSlide, setCurrentSlide] = useState(0)

  // Функция включает нужный слайд
  function goToSlide(index) {
    setCurrentSlide(index)
  }

  // Каждые 5 секунд автоматически переключаем слайд на следующий
  useEffect(() => {
    const timer = setInterval(function () {
      let nextSlide = currentSlide + 1
      if (nextSlide >= slides.length) {
        nextSlide = 0
      }
      setCurrentSlide(nextSlide)
    }, 5000)

    return function () {
      clearInterval(timer)
    }
  }, [currentSlide, slides.length])

  // Функция переключает слайд вперёд
  function handleNextSlide() {
    if (currentSlide === slides.length - 1) {
      goToSlide(0)
    } else {
      goToSlide(currentSlide + 1)
    }
  }

  // Функция переключает слайд назад
  function handlePrevSlide() {
    if (currentSlide === 0) {
      goToSlide(slides.length - 1)
    } else {
      goToSlide(currentSlide - 1)
    }
  }

  // Функция включает нужный слайд по клику на точку
  function handleGoToSlide(index) {
    goToSlide(index)
  }

  // Функция плавно прокручивает страницу к каталогу
  function handleGoToCatalog() {
    const catalog = document.getElementById('catalog')
    if (catalog !== null) {
      catalog.scrollIntoView({ behavior: 'smooth' })
    }
  }

  // Данные текущего слайда
  const slide = slides[currentSlide]

  return (
    <section className="hero">
      <div className="hero__container">
        <div className="hero__content">
          {/* Текст плавно выезжает снизу при смене слайда */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, y: 60 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -30 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="hero__title">{slide.title}</h1>
              <p className="hero__subtitle">{slide.subtitle}</p>
              <button
                type="button"
                className="hero__button"
                onClick={handleGoToCatalog}
              >
                {slide.button}
              </button>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            className="hero__image-wrap"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="hero__frame"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
            ></motion.div>

            <motion.img
              src={slideImages[currentSlide]}
              alt={slide.title}
              className="hero__image"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.04, rotate: [0, -2, 2, -1, 0] }}
              transition={{ duration: 0.5 }}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      <button
        type="button"
        className="hero__arrow hero__arrow_left"
        onClick={handlePrevSlide}
        aria-label={slides[0].title}
      >
        <ChevronLeft size={24} />
      </button>

      <button
        type="button"
        className="hero__arrow hero__arrow_right"
        onClick={handleNextSlide}
        aria-label={slides[1].title}
      >
        <ChevronRight size={24} />
      </button>

      <div className="hero__dots">
        {slides.map(function (item, index) {
          let dotClass = 'hero__dot'
          if (index === currentSlide) {
            dotClass = 'hero__dot hero__dot_active'
          }

          return (
            <button
              key={item.title}
              type="button"
              className={dotClass}
              onClick={function () {
                handleGoToSlide(index)
              }}
              aria-label={item.title}
            ></button>
          )
        })}
      </div>
    </section>
  )
}

export default HeroSlider