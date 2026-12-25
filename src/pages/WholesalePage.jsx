import { useEffect } from 'react'
import WholesaleHero from '../components/wholesale/WholesaleHero'
import WholesaleConditions from '../components/wholesale/WholesaleConditions'
import WholesaleForm from '../components/wholesale/WholesaleForm'
import './WholesalePage.css'

// Страница «Кейтеринг и опт»
function WholesalePage() {
  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="wholesale-page">
      <WholesaleHero />
      <WholesaleConditions />
      <WholesaleForm />
    </div>
  )
}

export default WholesalePage