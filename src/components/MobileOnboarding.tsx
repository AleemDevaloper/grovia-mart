import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Download, MapPin, X } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { A11y, Keyboard } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'
import type { Swiper as SwiperInstance } from 'swiper'

const onboardingKey = 'grovia-mobile-onboarding-v1'
const slides = [
  {
    eyebrow: 'THE GROVIA MARKET',
    title: 'Your everyday shop, all in one place.',
    description: 'Explore fresh produce, pantry staples and the little things your home needs.',
    image: '/assets/editorial/newsletter.jpg',
    alt: 'A shopper choosing fresh produce at a market',
  },
  {
    eyebrow: 'FIND YOUR FAVOURITES',
    title: 'A better way to browse.',
    description: 'Move through departments, discover new picks and keep your favourites close.',
    image: '/assets/editorial/market-hero.jpg',
    alt: 'Fresh market produce against a colourful background',
  },
  {
    eyebrow: 'MADE FOR YOUR ROUTINE',
    title: 'Shop on your time.',
    description: 'Check delivery coverage and choose an available slot when you are ready.',
    image: '/assets/editorial/market-wide-2.jpg',
    alt: 'Fresh vegetables arranged for a home grocery shop',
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
  const returnFocus = useRef<HTMLElement | null>(null)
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
      }, reduceMotion ? 0 : 360)
    }
  }, [reduceMotion])

  useEffect(() => {
    if (pathname.startsWith('/admin') || !window.matchMedia('(max-width: 760px)').matches || hasSeenOnboarding()) return
    const timeout = window.setTimeout(() => {
      const activeElement = document.activeElement
      returnFocus.current = activeElement instanceof HTMLElement && activeElement !== document.body
        ? activeElement
        : null
      setOpen(true)
    }, 650)
    return () => window.clearTimeout(timeout)
  }, [pathname])

  useEffect(() => {
    if (!open) return
    const alreadyLocked = document.body.classList.contains('no-scroll')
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
      if (!alreadyLocked) document.body.classList.remove('no-scroll')
      window.removeEventListener('keydown', onKeyDown)
      if (returnFocus.current?.isConnected) returnFocus.current.focus()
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
          transition={{ duration: reduceMotion ? 0 : 0.22 }}
        >
          <motion.section
            ref={panel}
            className="mobile-onboarding__panel"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`mobile-onboarding-title-${activeIndex + 1}`}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
            transition={{ duration: reduceMotion ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mobile-onboarding__hero">
              <Swiper
                className="mobile-onboarding__carousel"
                modules={[A11y, Keyboard]}
                slidesPerView={1}
                speed={reduceMotion ? 0 : 420}
                keyboard={{ enabled: true, onlyInViewport: true }}
                onSwiper={setSwiper}
                onSlideChange={(instance) => setActiveIndex(instance.realIndex)}
                aria-label={`Welcome slide ${activeIndex + 1} of ${slides.length}`}
              >
                {slides.map((slide, index) => (
                  <SwiperSlide key={slide.eyebrow}>
                    <div className="mobile-onboarding__image">
                      <img
                        src={slide.image}
                        alt={slide.alt}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                        decoding="async"
                      />
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>

              <div className="mobile-onboarding__top">
                <span className="mobile-onboarding__brand">
                  <img src="/assets/brand/grovia-mark.svg" alt="" />
                  <span><strong>GROVIA</strong><small>THE EVERYDAY MARKET</small></span>
                </span>
                <button ref={skipButton} type="button" className="mobile-onboarding__skip" onClick={() => finish()}>
                  Skip <X size={15} />
                </button>
              </div>
              <span className="mobile-onboarding__image-count" aria-hidden="true">
                {String(activeIndex + 1).padStart(2, '0')} <i>/</i> {String(slides.length).padStart(2, '0')}
              </span>
            </div>

            <div className="mobile-onboarding__content">
              <div className="mobile-onboarding__copy" aria-live="polite">
                <span className="mobile-onboarding__eyebrow">{slides[activeIndex].eyebrow}</span>
                <h1 id={`mobile-onboarding-title-${activeIndex + 1}`}>{slides[activeIndex].title}</h1>
                <p>{slides[activeIndex].description}</p>
              </div>

              <div className="mobile-onboarding__footer">
                <div className="mobile-onboarding__steps" aria-label="Welcome steps">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.eyebrow}
                      type="button"
                      className={index === activeIndex ? 'is-active' : ''}
                      aria-label={`Go to welcome step ${index + 1}`}
                      aria-current={index === activeIndex ? 'step' : undefined}
                      onClick={() => swiper?.slideTo(index)}
                    />
                  ))}
                </div>

                {activeIndex < slides.length - 1 ? (
                  <button type="button" className="mobile-onboarding__primary" onClick={() => swiper?.slideNext()}>
                    Continue <ArrowRight size={18} />
                  </button>
                ) : (
                  <>
                    <button type="button" className="mobile-onboarding__primary" onClick={() => finish()}>
                      Start exploring <ArrowRight size={18} />
                    </button>
                    <div className="mobile-onboarding__optional">
                      <button type="button" onClick={() => finish('location')}>
                        <MapPin size={15} /> Set delivery area
                      </button>
                      <button type="button" onClick={() => finish('install')}>
                        <Download size={15} /> Install Grovia
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
