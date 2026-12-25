import { useEffect } from 'react'
import ContactsBanner from '../components/contacts/ContactsBanner'
import PartnersSlider from '../components/contacts/PartnersSlider'
import ContactsAndDocs from '../components/contacts/ContactsAndDocs'
import './ContactsPage.css'

// Страница «Контакты»
function ContactsPage() {
  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="contacts-page">
      <ContactsBanner />
      <PartnersSlider />
      <ContactsAndDocs />
    </div>
  )
}

export default ContactsPage