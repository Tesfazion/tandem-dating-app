export function isValidCoordinates(latitude, longitude) {
  return Number.isFinite(latitude)
    && Number.isFinite(longitude)
    && latitude >= -90
    && latitude <= 90
    && longitude >= -180
    && longitude <= 180
}

export function getCurrentLocation() {
  if (!globalThis.isSecureContext) {
    return Promise.reject(Object.assign(new Error("Secure context required"), { code: "secure_context" }))
  }
  if (!globalThis.navigator?.geolocation) {
    return Promise.reject(Object.assign(new Error("Geolocation unavailable"), { code: "not_supported" }))
  }

  return new Promise((resolve, reject) => {
    globalThis.navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!isValidCoordinates(coords.latitude, coords.longitude)) {
          reject(Object.assign(new Error("Invalid coordinates"), { code: "invalid" }))
          return
        }
        resolve({ latitude: coords.latitude, longitude: coords.longitude })
      },
      (error) => {
        const code = error.code === 1
          ? "permission_denied"
          : error.code === 3
            ? "timeout"
            : "position_unavailable"
        reject(Object.assign(new Error("Could not get current location"), { code }))
      },
      { enableHighAccuracy: false, maximumAge: 30_000, timeout: 10_000 },
    )
  })
}
