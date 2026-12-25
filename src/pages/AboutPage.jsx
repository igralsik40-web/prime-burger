import { useEffect } from 'react'
import MissionAndVision from '../components/about/MissionAndVision'
import CoreValues from '../components/about/CoreValues'
import JoinUsBanner from '../components/about/JoinUsBanner'
import './AboutPage.css'

// Страница «О нас»
function AboutPage() {
  // При открытии страницы прокручиваем её в самое начало
  useEffect(function () {
    window.scrollTo(0, 0)
  }, [])

  return (
    <div className="about-page">
      <MissionAndVision />
      <CoreValues />
      <JoinUsBanner />
    </div>
  )
}

export default AboutPage