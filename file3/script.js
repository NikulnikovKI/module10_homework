const chatLog = document.getElementById('chatLog');
const chatInput = document.getElementById('chatInput');
const sendButton = document.querySelector('.j-send-btn');
const geolocationButton = document.querySelector('.j-geolocation-btn');

const wsUrl = 'wss://echo-ws-service.herokuapp.com';
let websocket;

function addMessage(message, type) {
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', type);
    messageElement.textContent = message;
    chatLog.appendChild(messageElement);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function addGeolocationLink(latitude, longitude) {
    const link = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;
    const messageElement = document.createElement('div');
    messageElement.classList.add('chat-message', 'sent');
    messageElement.innerHTML = `<a href="${link}" target="_blank">Ваша геолокация</a>`;
    chatLog.appendChild(messageElement);
    chatLog.scrollTop = chatLog.scrollHeight;
}

function initWebSocket() {
    websocket = new WebSocket(wsUrl);

    websocket.onopen = () => {
        console.log('WebSocket соединение установлено.');
        addMessage('Соединение установлено. Можете начать чат.', 'received');
    };

    websocket.onmessage = (event) => {
        console.log('Получено сообщение:', event.data);

        let messageText = event.data;
        try {
            const parsedData = JSON.parse(messageText);
            if (typeof parsedData === 'object' && parsedData !== null && parsedData.hasOwnProperty('lat') && parsedData.hasOwnProperty('lon')) {
                return;
            }
            if (messageText.startsWith('https://www.openstreetmap.org/')) {
                return;
            }
        } catch (e) {
            if (!messageText.startsWith('https://www.openstreetmap.org/')) {
                addMessage(messageText, 'received');
            }
        }
    };

    websocket.onerror = (error) => {
        console.error('WebSocket ошибка:', error);
        addMessage('Ошибка соединения с сервером.', 'received');
    };

    websocket.onclose = () => {
        console.log('WebSocket соединение закрыто.');
        setTimeout(() => {
            initWebSocket();
        }, 5000);
    };
}

sendButton.addEventListener('click', () => {
    if (!websocket || websocket.readyState !== WebSocket.OPEN) {
        addMessage('Сервер недоступен. Попробуйте позже.', 'received');
        return;
    }
    const message = chatInput.value.trim();
    if (message) {
        websocket.send(message);
        addMessage(message, 'sent');
        chatInput.value = '';
    }
});

chatInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        sendButton.click();
    }
});

geolocationButton.addEventListener('click', () => {
    if (!websocket || websocket.readyState !== WebSocket.OPEN) {
        addMessage('Сервер недоступен. Попробуйте позже.', 'received');
        return;
    }

    if (!navigator.geolocation) {
        addMessage('Ваш браузер не поддерживает геолокацию.', 'received');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const { latitude, longitude } = position.coords;
            console.log(`Геолокация: Широта ${latitude}, Долгота ${longitude}`);

            addGeolocationLink(latitude, longitude);

            const geoMessage = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;
            websocket.send(geoMessage);
        },
        (error) => {
            console.error('Ошибка получения геолокации:', error);
            let errorMessage = 'Не удалось получить геолокацию.';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    errorMessage = 'Пользователь отказал в разрешении на получение геолокации.';
                    break;
                case error.POSITION_UNAVAILABLE:
                    errorMessage = 'Информация о местоположении недоступна.';
                    break;
                case error.TIMEOUT:
                    errorMessage = 'Превышено время ожидания запроса местоположения.';
                    break;
                case error.UNKNOWN_ERROR:
                    errorMessage = 'Произошла неизвестная ошибка.';
                    break;
            }
            addMessage(errorMessage, 'received');
        }
    );
});

initWebSocket();
