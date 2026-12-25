import { useSelector } from 'react-redux'
import { Clock, MapPin, Phone } from 'lucide-react'
import { translations } from '../../data/translations'
import './RetailCard.css'

// Карточка одного филиала бургерной
function RetailCard({ branch, image }) {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты страницы «Наши бургерные»
  const text = currentTexts.retail

  return (
    <article className="retail-card">
      <div className="retail-card__image-wrap">
        <img
          src={image}
          alt={branch.name}
          className="retail-card__image"
        />
        <span className="retail-card__badge">Prime Burger</span>
      </div>

      <div className="retail-card__body">
        <h3 className="retail-card__name">{branch.name}</h3>

        <div className="retail-card__row">
          <MapPin size={17} className="retail-card__icon" />
          <span>
            <strong>{text.addressLabel}:</strong> {branch.address}
          </span>
        </div>

        <div className="retail-card__row">
          <Clock size={17} className="retail-card__icon" />
          <span>
            <strong>{text.hoursLabel}:</strong> {branch.hours}
          </span>
        </div>

        <a href={'tel:' + branch.phone} className="retail-card__phone">
          <Phone size={17} />
          {branch.phone}
        </a>
      </div>
    </article>
  )
}

export default RetailCard