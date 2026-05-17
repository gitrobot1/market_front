const REMEMBER_KEY = 'mall_login_remember'

function encodePassword(password) {
  try {
    return btoa(encodeURIComponent(password))
  } catch {
    return ''
  }
}

function decodePassword(encoded) {
  if (!encoded) return ''
  try {
    return decodeURIComponent(atob(encoded))
  } catch {
    return ''
  }
}

export function hasRememberedLogin() {
  return Boolean(getRememberedLogin())
}

export function getRememberedLogin() {
  const raw = localStorage.getItem(REMEMBER_KEY)
  if (!raw) return null

  try {
    const data = JSON.parse(raw)
    if (!data?.enabled || !data?.username) return null

    const password = data.password
      ? decodePassword(data.password)
      : decodePassword(data.passwordEncoded)

    if (!password) return null

    return {
      username: data.username,
      password,
    }
  } catch {
    return null
  }
}

export function saveRememberedLogin({ username, password }) {
  localStorage.setItem(
    REMEMBER_KEY,
    JSON.stringify({
      enabled: true,
      username: String(username).trim(),
      password: encodePassword(String(password)),
    }),
  )
}

export function clearRememberedLogin() {
  localStorage.removeItem(REMEMBER_KEY)
}
