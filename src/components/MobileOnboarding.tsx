import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Download, MapPin, Sparkles, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { A11y, Keyboard } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'

const onboardingKey = 'grovia-mobile-onboarding-v1'
const slides = [
  {
    eyebrow: 'Welcome to Grovia',
    title: 'Your everyday market, made fresh.',
    description: 'Explore fresh picks, pantry favourites and the little things that make home feel like home.',
    image: '/assets/editorial/market-hero.jpg',
    alt: 'A thoughtfully arranged selection from the Grovia market',
  },
  {
    eyebrow: 'Find your favourites',
    title: 'A better shop, at your pace.',
    description: 'Browse departments, discover weekly picks and keep the products you love close at hand.',
    image: '/assets/editorial/market-wide-1.jpg',
    alt: 'Fresh market produce ready for the week',
  },
  {
    eyebrow: 'Delivery that fits your day',
    title: 'Know what works for your area.',
    description: 'Choose your neighborhood to check delivery coverage and see the options available to you.',
    image: '/assets/editorial/market-wide-2.jpg',
    alt: 'Groceries selected for a home delivery',
  },
]

function hasSeenOnboarding() {
  try {
    return window.localStorage.getItem(onboardingKey) === 'done'
  } catch (error) {
    console.warn('Grovia could not remember the mobile welcome screen on this device.', error)
    return false
  }
}

export function MobileOnboarding() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null)
  const skipButton = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLElement>(null)
  const reduceMotion = useReducedMotion()

  const finish = useCallback((action?: 'location' | 'install') => {
    try {
      window.localStorage.setItem(onboardingKey, 'done')
    } catch (error) {
      console.warn('Grovia could not save the mobile welcome preference.', error)
    }
    setOpen(false)
    if (action) {
      window.setTimeout(() => {
        window.dispatchEvent(new Event(action === 'location' ? 'grovia:open-location' : 'grovia:open-install'))
      }, 360)
    }
  }, [])

  useEffect(() => {
    if (pathname.startsWith('/admin') || !window.matchMedia('(max-width: 760px)').matches || hasSeenOnboarding()) return
    const timeout = window.setTimeout(() => setOpen(true), 650)
    return () => window.clearTimeout(timeout)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    skipButton.current?.focus()
    document.body.classList.add('no-scroll')
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') finish()
      if (event.key === 'Tab') {
        const controls = panel.current?.querySelectorAll<HTMLElement>('button:not([disabled])')
        if (!controls?.length) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.classList.remove('no-scroll')
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [finish, open])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="mobile-onboarding"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) finish()
          }}
        >
          <motion.section
            ref={panel}
            className="mobile-onboarding__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`mobile-onboarding-title-${activeIndex + 1}`}
            initial={reduceMotion ? false : { opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.985 }}
            transition={{ duration: reduceMotion ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-onboarding__top">
              <span className="mobile-onboarding__brand"><Sparkles size={15} /> GROVIA MART</span>
              <button ref={skipButton} type="button" className="mobile-onboarding__skip" onClick={() => finish()}>
                Skip intro <X size={15} />
              </button>
            </div>

            <Swiper
              className="mobile-onboarding__carousel"
              modules={[A11y, Keyboard]}
              slidesPerView={1}
              speed={reduceMotion ? 0 : 460}
              keyboard={{ enabled: true, onlyInViewport: true }}
              onSwiper={setSwiper}
              onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
              aria-label="Welcome to Grovia Mart"
            >
              {slides.map((slide, index) => (
                <SwiperSlide key={slide.eyebrow}>
                  <article className="mobile-onboarding__slide">
                    <div className="mobile-onboarding__image">
                      <img src={slide.image} alt={slide.alt} fetchPriority={index === 0 ? 'high' : 'auto'} />
                      <span className="mobile-onboarding__image-badge">
                        <Sparkles size={14} /> Freshness, at your fingertips
                      </span>
                    </div>
                    <div className="mobile-onboarding__copy" aria-live="polite">
                      <span className="eyebrow">{slide.eyebrow}</span>
                      <h1 id={`mobile-onboarding-title-${index + 1}`}>{slide.title}</h1>
                      <p>{slide.description}</p>
                    </div>
                  </article>
                </SwiperSlide>
              ))}
            </Swiper>

            <div className="mobile-onboarding__progress">
              <span aria-live="polite">0{activeIndex + 1} <i>/</i> 0{slides.length}</span>
              <div className="mobile-onboarding__dots" aria-label="Welcome slides">
                {slides.map((slide, index) => (
                  <button
                    key={slide.eyebrow}
                    type="button"
                    className={index === activeIndex ? 'is-active' : ''}
                    aria-label={`Go to welcome slide ${index + 1}`}
                    aria-current={index === activeIndex ? 'step' : undefined}
                    onClick={() => swiper?.slideTo(index)}
                  />
                ))}
              </div>
              {activeIndex < slides.length - 1 ? (
                <button type="button" className="mobile-onboarding__next" onClick={() => swiper?.slideNext()}>
                  Next <ArrowRight size={17} />
                </button>
              ) : (
                <span className="mobile-onboarding__ready">You’re all set</span>
              )}
            </div>

            {activeIndex === slides.length - 1 && (
              <div className="mobile-onboarding__actions">
                <button type="button" className="btn btn--primary btn--block" onClick={() => finish('location')}>
                  <MapPin size={17} /> Choose delivery area
                </button>
                <div>
                  <button type="button" className="mobile-onboarding__action-link" onClick={() => finish('install')}>
                    <Download size={15} /> Install the app
                  </button>
                  <button type="button" className="mobile-onboarding__action-link" onClick={() => finish()}>
                    Start exploring <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
