// ============ BASE URL ============
const BASE_URL = 'https://api.freeapi.app/api/v1/users'

// ============ DOM ELEMENTS ============
const loginPage = document.getElementById('login-page')
const registerPage = document.getElementById('register-page')
const profilePage = document.getElementById('profile-page')
const navLinks = document.getElementById('nav-links')
const navUser = document.getElementById('nav-user')
const navUsername = document.getElementById('nav-username')
const toastEl = document.getElementById('toast')
const loaderEl = document.getElementById('loader')

// ============ TOAST ============
function showToast(message, type = 'success') {
  toastEl.textContent = message
  toastEl.className = `toast toast-${type}`
  toastEl.classList.remove('hidden')

  setTimeout(() => {
    toastEl.classList.add('hidden')
  }, 3000)
}

// ============ LOADER ============
function showLoader() {
  loaderEl.classList.remove('hidden')
}

function hideLoader() {
  loaderEl.classList.add('hidden')
}

// ============ PAGE NAVIGATION ============
function showPage(page) {
  loginPage.classList.add('hidden')
  registerPage.classList.add('hidden')
  profilePage.classList.add('hidden')

  if (page === 'login') {
    loginPage.classList.remove('hidden')
    navLinks.classList.remove('hidden')
    navUser.classList.add('hidden')
  } else if (page === 'register') {
    registerPage.classList.remove('hidden')
    navLinks.classList.remove('hidden')
    navUser.classList.add('hidden')
  } else if (page === 'profile') {
    profilePage.classList.remove('hidden')
    navLinks.classList.add('hidden')
    navUser.classList.remove('hidden')
  }
}

// ============ API HELPER ============
async function apiRequest(endpoint, method = 'GET', body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
  }

  if (body) {
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options)
  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong')
  }

  return data
}

// ============ REGISTER ============
async function registerUser(event) {
  event.preventDefault()

  const username = document.getElementById('register-username').value.trim()
  const email = document.getElementById('register-email').value.trim()
  const password = document.getElementById('register-password').value
  const role = document.getElementById('register-role').value

  if (!username || !email || !password) {
    showToast('Please fill all fields', 'error')
    return
  }

  try {
    showLoader()

    await apiRequest('/register', 'POST', {
      username,
      email,
      password,
      role,
    })

    showToast('Registration successful! Please login.')
    document.getElementById('register-form').reset()
    showPage('login')
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    hideLoader()
  }
}

// ============ LOGIN ============
async function loginUser(event) {
  event.preventDefault()

  const username = document.getElementById('login-username').value.trim()
  const password = document.getElementById('login-password').value

  if (!username || !password) {
    showToast('Please fill all fields', 'error')
    return
  }

  try {
    showLoader()

    const result = await apiRequest('/login', 'POST', {
      username,
      password,
    })

    // Store token if returned in response
    if (result.data && result.data.accessToken) {
      localStorage.setItem('accessToken', result.data.accessToken)
    }

    showToast('Login successful!')
    document.getElementById('login-form').reset()

    await fetchCurrentUser()
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    hideLoader()
  }
}

// ============ FETCH CURRENT USER ============
async function fetchCurrentUser() {
  try {
    showLoader()

    // Try with token from localStorage
    const token = localStorage.getItem('accessToken')

    const options = {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    }

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`
    }

    const response = await fetch(`${BASE_URL}/current-user`, options)
    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Not authenticated')
    }

    const user = data.data

    // Update profile page
    document.getElementById('profile-avatar').textContent =
      user.username ? user.username.charAt(0).toUpperCase() : '?'

    document.getElementById('profile-name').textContent =
      user.username || 'Unknown'

    document.getElementById('profile-role').textContent =
      user.role || 'USER'

    document.getElementById('profile-email').textContent =
      user.email || '-'

    document.getElementById('profile-username').textContent =
      user.username || '-'

    document.getElementById('profile-user-role').textContent =
      user.role || '-'

    document.getElementById('profile-verified').textContent =
      user.isEmailVerified ? 'Yes ✅' : 'No ❌'

    document.getElementById('profile-created').textContent =
      user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'

    // Update navbar
    navUsername.textContent = `@${user.username}`

    showPage('profile')
  } catch (err) {
    showPage('login')
  } finally {
    hideLoader()
  }
}

// ============ LOGOUT ============
async function logoutUser() {
  try {
    showLoader()

    const token = localStorage.getItem('accessToken')

    const options = {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include',
    }

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`
    }

    await fetch(`${BASE_URL}/logout`, options)

    localStorage.removeItem('accessToken')

    showToast('Logged out successfully!')
    showPage('login')
  } catch (err) {
    showToast(err.message, 'error')
  } finally {
    hideLoader()
  }
}

// ============ ON PAGE LOAD ============
// Check if user is already logged in
;(function init() {
  const token = localStorage.getItem('accessToken')

  if (token) {
    fetchCurrentUser()
  } else {
    showPage('login')
  }
})()