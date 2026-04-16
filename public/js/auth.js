// Аутентификация
async function register(email, password, username) {
    // Проверка заполнения полей
    if (!email || !password || !username) {
        showNotification('Заполните все поля: email, пароль и никнейм', 'error');
        return;
    }
    
    if (password.length < 4) {
        showNotification('Пароль должен быть минимум 4 символа', 'error');
        return;
    }
    
    if (username.length < 3) {
        showNotification('Никнейм должен быть минимум 3 символа', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${CONFIG.API_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email, 
                password,
                username 
            })
        });
        const data = await response.json();
        if (response.ok) {
            showNotification('Регистрация успешна! Теперь войдите', 'success');
            renderAuth(); // Очищаем форму
            // Очищаем поля
            document.getElementById('regEmail').value = '';
            document.getElementById('regPassword').value = '';
            document.getElementById('regUsername').value = '';
        } else {
            showNotification(data.error || 'Ошибка регистрации', 'error');
        }
    } catch (error) {
        console.error('Register error:', error);
        showNotification('Ошибка сервера', 'error');
    }
}

// Функция login (остается без изменений)
async function login(email, password) {
    if (!email || !password) {
        showNotification('Введите email и пароль', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${CONFIG.API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (response.ok) {
            token = data.token;
            currentUser = data.user;
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(currentUser));
            showNotification(`Добро пожаловать, ${data.user.username || email}!`, 'success');
            renderApp();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showNotification('Ошибка сервера', 'error');
    }
}

async function login(email, password) {
    try {
        const response = await fetch(`${CONFIG.API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await response.json();
        if (response.ok) {
            token = data.token;
            currentUser = data.user;
            localStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
            localStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(currentUser));
            showNotification(`Добро пожаловать, ${email}!`, 'success');
            renderApp();
        } else {
            showNotification(data.error, 'error');
        }
    } catch (error) {
        showNotification('Ошибка сервера', 'error');
    }
}

function logout() {
    localStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER);
    currentUser = null;
    token = null;
    renderApp();
}