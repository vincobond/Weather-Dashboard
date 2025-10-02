// NijaWeatherBot Service Worker
const CACHE_NAME = 'nijaweatherbot-v1'
const urlsToCache = [
  '/',
  '/manifest.json',
  '/icon-192x192.png',
  '/favicon.ico'
]

// Install Service Worker
self.addEventListener('install', (event) => {
  console.log('🚀 NijaWeatherBot Service Worker Installing...')
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Caching app shell')
        return cache.addAll(urlsToCache)
      })
  )
  self.skipWaiting()
})

// Fetch Handler
self.addEventListener('fetch', (event) => {
  // Skip service worker for development files
  if (event.request.url.includes('/src/') || 
      event.request.url.includes('/@react-refresh') ||
      event.request.url.includes('/@vite/')) {
    return
  }
  
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Return cached version or fetch from network
        return response || fetch(event.request)
      })
      .catch(() => {
        // Return a fallback response if both cache and network fail
        return new Response('Offline', { status: 503 })
      })
  )
})

// Activate Handler
self.addEventListener('activate', (event) => {
  console.log('✅ NijaWeatherBot Service Worker Activated')
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName)
            return caches.delete(cacheName)
          }
        })
      )
    })
  )
})

// Background Sync for offline functionality
self.addEventListener('sync', (event) => {
  if (event.tag === 'background-sync') {
    console.log('🔄 Background sync triggered')
    event.waitUntil(doBackgroundSync())
  }
})

function doBackgroundSync() {
  // Handle background sync for offline weather data
  return fetch('/api/weather')
    .then(response => response.json())
    .then(data => {
      console.log('📡 Background sync completed:', data)
    })
    .catch(error => {
      console.log('❌ Background sync failed:', error)
    })
}

// Push notification handler
self.addEventListener('push', (event) => {
  const options = {
    body: event.data ? event.data.text() : 'New update from NijaWeatherBot!',
    icon: '/icon-192x192.png',
    badge: '/icon-72x72.png',
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1
    },
    actions: [
      {
        action: 'explore',
        title: 'Open App',
        icon: '/icon-192x192.png'
      },
      {
        action: 'close',
        title: 'Close',
        icon: '/icon-192x192.png'
      }
    ]
  }

  event.waitUntil(
    self.registration.showNotification('NijaWeatherBot 🇳🇬', options)
  )
})

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'explore') {
    event.waitUntil(
      clients.openWindow('/')
    )
  }
})
