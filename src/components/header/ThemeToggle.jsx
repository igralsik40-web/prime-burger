import { useDispatch, useSelector } from 'react-redux'
import { Moon, Sun } from 'lucide-react'
import { uiActions } from '../../store/uiSlice'
import { translations } from '../../data/translations'
import './ThemeToggle.css'

// Кнопка переключения темы: день или ночь (иконка с подсказкой)
function ThemeToggle() {
  // Отправляем действия в хранилище Redux
  const dispatch = useDispatch()

  // Берём текущую тему из хранилища
  const theme = useSelector((state) => state.ui.theme)

  // Берём текущий язык из хранилища
  const language = useSelector((state) => state.ui.language)

  // Находим тексты для выбранного языка
  const currentTexts = translations[language]

  // Функция переключает тему при нажатии на кнопку
  function handleToggleTheme() {
    dispatch(uiActions.toggleTheme())
  }

  // Проверяем, включена ли тёмная тема
  let isDark = false
  if (theme === 'dark') {
    isDark = true
  }

  // Текст подсказки в зависимости от темы
  let titleText = currentTexts.day
  if (isDark === true) {
    titleText = currentTexts.night
  }

  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={handleToggleTheme}
      title={titleText}
      aria-label={titleText}
    >
      {isDark ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  )
}

export default ThemeToggle