import type { DeliveryPin } from '../store'

type LocationFailure = 'unsupported' | 'insecure' | 'denied' | 'unavailable' | 'timeout'

export class LocationAccessError extends Error {
  readonly reason: LocationFailure

  constructor(reason: LocationFailure) {
    super(reason)
    this.name = 'LocationAccessError'
    this.reason = reason
  }
}

export function getCurrentDeliveryLocation(): Promise<DeliveryPin> {
  if (!navigator.geolocation) {
    return Promise.reject(new LocationAccessError('unsupported'))
  }

  const isLocalhost = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  if (!window.isSecureContext && !isLocalhost) {
    return Promise.reject(new LocationAccessError('insecure'))
  }

  return new Promise((resolve, reject) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
      (error) => {
        const reason: LocationFailure = error.code === error.PERMISSION_DENIED
          ? 'denied'
          : error.code === error.TIMEOUT
            ? 'timeout'
            : 'unavailable'
        reject(new LocationAccessError(reason))
      },
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
    )
  })
}

export function getLocationErrorMessage(error: unknown, context: 'header' | 'checkout') {
  const fallback = context === 'header'
    ? 'We could not get your location. You can still choose your delivery area manually.'
    : 'We could not get your location. You can still enter your address manually.'

  if (!(error instanceof LocationAccessError)) return fallback

  switch (error.reason) {
    case 'unsupported':
      return 'Location sharing is not available in this browser. You can still enter your address manually.'
    case 'insecure':
      return 'Location access requires a secure HTTPS connection. You can still enter your address manually.'
    case 'denied':
      return 'Location access was denied. Allow it for Grovia in your browser or device settings, then try again.'
    case 'timeout':
      return 'Your device took too long to find your location. Check that location services are on and try again.'
    case 'unavailable':
      return 'Your device could not determine your location. Check that location services are on and try again.'
    default:
      return fallback
  }
}
