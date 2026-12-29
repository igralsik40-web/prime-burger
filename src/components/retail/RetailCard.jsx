import { useSelector } from 'react-redux'
import { Clock, MapPin, Phone, Wallet } from 'lucide-react'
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

        <div className="retail-card__row">
          <Wallet size={17} className="retail-card__icon" />
          <span>
            <strong>{text.averageCheck}:</strong> {branch.avgCheck}{' '}
            {currentTexts.currency}
          </span>
        </div>

        <a href={'tel:' + branch.phone} className="retail-card__phone">
          <Phone size={17} />
          {branch.phone}
        </a>

        {/* Особенности филиала: что где есть */}
        {Array.isArray(branch.features) && branch.features.length > 0 ? (
          <div className="retail-card__features">
            {branch.features.map(function (featureKey) {
              return (
                <span key={featureKey} className="retail-card__feature">
                  {text.features[featureKey]}
                </span>
              )
            })}
          </div>
        ) : null}
      </div>
    </article>
  )
}

export default RetailCard
