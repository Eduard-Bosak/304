/**
 * API-модуль для работы с аутентификацией пользователей
 * 
 * Назначение:
 * Данный модуль содержит функции для взаимодействия с backend API
 * в части регистрации и аутентификации пользователей.
 */

/**
 * Интерфейс данных для регистрации пользователя
 * 
 * Определяет структуру объекта с данными пользователя,
 * который будет отправлен на сервер при регистрации.
 */
interface RegisterUserData {
  login: string;    // Логин пользователя (уникальный идентификатор)
  email: string;    // Email пользователя (для связи и восстановления доступа)
  password: string; // Пароль пользователя (должен быть зашифрован на сервере)
}

/**
 * Функция регистрации нового пользователя
 * 
 * Описание:
 * Отправляет POST-запрос на endpoint регистрации с данными пользователя.
 * Возвращает Promise с объектом Response для дальнейшей обработки.
 * 
 * Параметры запроса:
 * - URL: '/api/auth/register' - endpoint регистрации на backend
 * - Метод: POST - создание нового ресурса (пользователя)
 * - Headers: Content-Type: application/json - указывает, что тело запроса в формате JSON
 * - Body: JSON-строка с данными пользователя
 * 
 * Обработка ответа:
 * Функция возвращает объект Response "как есть", без обработки.
 * Это позволяет вызывающему коду самостоятельно решить, как обрабатывать:
 * - Успешные ответы (status 200-299)
 * - Ошибки клиента (status 400-499)
 * - Ошибки сервера (status 500-599)
 * 
 * Примеры использования:
 * ```typescript
 * // Вариант 1: Базовая проверка успешности
 * const response = await registerUser({ login: 'user', email: 'user@example.com', password: 'pass123' });
 * if (response.ok) {
 *   console.log('Регистрация успешна');
 * }
 * 
 * // Вариант 2: Обработка JSON-ответа
 * const response = await registerUser(data);
 * const result = await response.json();
 * if (response.ok) {
 *   console.log('ID нового пользователя:', result.userId);
 * } else {
 *   console.error('Ошибка:', result.message);
 * }
 * 
 * // Вариант 3: Обработка ошибок сети
 * try {
 *   const response = await registerUser(data);
 *   // обработка ответа
 * } catch (error) {
 *   console.error('Ошибка сети:', error);
 * }
 * ```
 * 
 * @param data - Объект с данными пользователя для регистрации
 * @returns Promise<Response> - Promise, резолвящийся в объект Response от fetch API
 * 
 * @throws Может выбросить исключение в случае ошибок сети (нет подключения, timeout и т.д.)
 * 
 * Примечание для production:
 * В реальном приложении следует добавить:
 * - Обработку timeout'ов (AbortController)
 * - Retry-логику для повторных попыток при сетевых ошибках
 * - Логирование запросов для отладки
 * - CSRF-токены для защиты от атак
 * - Валидацию данных перед отправкой
 */
export async function registerUser(data: RegisterUserData): Promise<Response> {
  return fetch('/api/auth/register', {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json' 
    },
    body: JSON.stringify(data),
  });
}