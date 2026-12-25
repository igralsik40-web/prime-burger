import { useSelector } from 'react-redux'
import {
  Camera,
  Clock,
  Flame,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react'
import { translations } from '../data/translations'
import './Footer.css'

// Подвал сайта: логотип, быстрые ссылки, контакты, график и соцсети
function Footer() {
  // Берём текущий язык из хранилища Redux
  const language = useSelector((state) => state.ui.language)

  // Находим переводы для выбранного языка
  const currentTexts = translations[language]

  // Тексты подвала
  const text = currentTexts.footer

  // Быстрые ссылки на все разделы сайта (обычный текст без переходов)
  const quickLinks = [
    { id: 1, title: text.home },
    { id: 2, title: currentTexts.nav.catering },
    { id: 3, title: currentTexts.nav.burgerHouses },
    { id: 4, title: currentTexts.nav.contacts },
    { id: 5, title: currentTexts.nav.about },
    { id: 6, title: currentTexts.nav.reviews },
    { id: 7, title: currentTexts.favorites },
    { id: 8, title: currentTexts.account },
  ]

  // Соцсети: используем доступные иконки Lucide
  const socialLinks = [
    { id: 1, label: 'Telegram', icon: Send },
    { id: 2, label: 'WhatsApp', icon: MessageCircle },
    { id: 3, label: 'Instagram', icon: Camera },
    { id: 4, label: 'Website', icon: Globe },
  ]

  return (
    <footer className="footer">
      <div className="footer__container">
        <div className="footer__grid">
          {/* Левая колонка: логотип, описание и соцсети */}
          <div className="footer__brand">
            <div className="footer__logo">
              <span className="footer__logo-icon">
                <Flame size={22} />
              </span>
              <span>PRIME BURGER</span>
            </div>

            <p className="footer__description">{text.description}</p>

            <span className="footer__social-title">{text.socialTitle}</span>
            <div className="footer__socials">
              {socialLinks.map(function (link) {
                // Достаём иконку соцсети в отдельную переменную
                const Icon = link.icon

                return (
                  <span
                    key={link.id}
                    className="footer__social"
                    aria-label={link.label}
                  >
                    <Icon size={18} />
                  </span>
                )
              })}
            </div>
          </div>

          {/* Колонка с быстрыми ссылками (просто текст) */}
          <div className="footer__column">
            <h3 className="footer__heading">{text.quickTitle}</h3>
            <ul className="footer__list">
              {quickLinks.map(function (link) {
                return (
                  <li key={link.id} className="footer__link">
                    {link.title}
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Колонка с контактами (просто текст) */}
          <div className="footer__column">
            <h3 className="footer__heading">{text.contactsTitle}</h3>
            <ul className="footer__list">
              <li className="footer__contact">
                <MapPin size={17} />
                <span>{text.address}</span>
              </li>
              <li className="footer__contact">
                <Phone size={17} />
                <span>{text.phone}</span>
              </li>
              <li className="footer__contact">
                <Mail size={17} />
                <span>{text.email}</span>
              </li>
            </ul>
          </div>

          {/* Колонка с графиком работы */}
          <div className="footer__column">
            <h3 className="footer__heading">{text.scheduleTitle}</h3>
            <ul className="footer__list">
              <li className="footer__contact">
                <Clock size={17} />
                <span>{text.weekdays}</span>
              </li>
              <li className="footer__contact">
                <Clock size={17} />
                <span>{text.weekend}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <span>© 2026 PRIME BURGER. {text.rights}</span>
        </div>
      </div>
    </footer>
  )
}

export default Footer