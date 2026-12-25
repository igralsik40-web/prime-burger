import { useSelector } from 'react-redux'
import { translations } from '../../data/translations'
import './Loader.css'

// Анимация загрузки, которая показывается пока «грузится» каталог
function Loader() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  return (
    <div className="loader">
      <div className="loader__spinner"></div>
      <p className="loader__text">{currentTexts.catalog.loading}</p>
    </div>
  )
}

export default Loader