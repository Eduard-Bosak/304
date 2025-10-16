/**
 * Компонент формы регистрации пользователя
 * 
 * Назначение:
 * Данный компонент реализует форму регистрации с валидацией полей ввода.
 * Использует библиотеку simple-react-validator для проверки корректности введённых данных.
 * 
 * Основные возможности:
 * - Валидация полей в режиме реального времени (при потере фокуса)
 * - Блокировка кнопки отправки при наличии ошибок валидации
 * - Отображение сообщений об ошибках под каждым полем
 * - Отправка данных через callback-функцию onSubmit
 */

import React, { useState } from 'react';
import SimpleReactValidator from 'simple-react-validator';

/**
 * Интерфейс props компонента RegistrationForm
 * 
 * @property onSubmit - Callback-функция, вызываемая при успешной валидации формы.
 *                      Принимает объект с полями login, email и password.
 */
interface RegistrationFormProps {
  onSubmit: (data: { login: string; email: string; password: string }) => void;
}

/**
 * Функциональный компонент формы регистрации
 * 
 * @param props - Свойства компонента, содержащие callback onSubmit
 * @returns JSX.Element - Отрендеренная форма регистрации
 */
const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSubmit }) => {
  // State для хранения значения поля логина
  const [login, setLogin] = useState('');
  
  // State для хранения значения поля email
  const [email, setEmail] = useState('');
  
  // State для хранения значения поля пароля
  const [password, setPassword] = useState('');
  
  // State для отслеживания факта успешной отправки формы
  const [submitted, setSubmitted] = useState(false);
  
  /**
   * State для принудительного обновления компонента
   * 
   * Обоснование:
   * simple-react-validator не вызывает автоматический ререндер компонента
   * после изменения своего внутреннего состояния. Поэтому мы используем
   * дополнительный state с числовым значением, который при изменении
   * заставляет React перерисовать компонент.
   * 
   * Механизм работы:
   * - Первый элемент деструктуризации (переменная) не используется, поэтому заменён на _
   * - Второй элемент (функция forceUpdate) инкрементирует счётчик, вызывая ререндер
   */
  const [, forceUpdate] = useState<number>(0);
  
  /**
   * Создание экземпляра валидатора с настройкой автоматического обновления
   * 
   * Параметры конфигурации:
   * - autoForceUpdate: Объект с методом forceUpdate, который будет вызываться
   *   валидатором при изменении состояния валидации
   * 
   * Принцип работы:
   * 1. Валидатор вызывает переданную функцию forceUpdate
   * 2. Функция увеличивает значение state на 1
   * 3. Изменение state триггерит ререндер компонента
   * 4. Компонент перерисовывается с актуальными сообщениями об ошибках
   * 
   * Почему useState, а не просто создание экземпляра:
   * useState гарантирует, что валидатор создаётся только один раз при монтировании
   * компонента и сохраняет своё состояние между ререндерами.
   */
  const [validator] = useState(
    new SimpleReactValidator({
      autoForceUpdate: { forceUpdate: () => forceUpdate(prev => prev + 1) },
    })
  );

  /**
   * Обработчик отправки формы
   * 
   * Алгоритм работы:
   * 1. Предотвращаем стандартное поведение браузера (перезагрузку страницы)
   * 2. Проверяем валидность всех полей через validator.allValid()
   * 3. Если все поля валидны:
   *    - Вызываем callback onSubmit с данными формы
   *    - Устанавливаем флаг submitted в true для отображения сообщения об успехе
   * 4. Если есть ошибки валидации:
   *    - Вызываем showMessages() для активации отображения всех сообщений об ошибках
   *    - Принудительно обновляем компонент для отображения этих сообщений
   * 
   * @param e - Событие отправки формы
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (validator.allValid()) {
      // Все поля прошли валидацию - отправляем данные
      onSubmit({ login, email, password });
      setSubmitted(true);
    } else {
      // Есть ошибки валидации - показываем их пользователю
      validator.showMessages();
      forceUpdate(prev => prev + 1);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* 
        Блок поля Login
        
        Связь label и input:
        - htmlFor в label связан с id в input
        - Это обеспечивает доступность (accessibility) и корректную работу тестов
        - При клике на label фокус автоматически переходит на соответствующий input
      */}
      <div>
        <label htmlFor="login">Login</label>
        <input
          id="login"
          type="text"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
          onBlur={() => validator.showMessageFor('login')}
        />
        {/* 
          Вывод сообщения об ошибке для поля login
          
          Параметры validator.message():
          1. 'login' - имя поля (используется в сообщении об ошибке)
          2. login - текущее значение поля для проверки
          3. 'required' - правило валидации (поле обязательно для заполнения)
          
          Возвращает JSX с сообщением об ошибке или null, если ошибок нет
        */}
        {validator.message('login', login, 'required')}
      </div>

      {/* 
        Блок поля Email
        
        Правила валидации:
        - required: поле обязательно для заполнения
        - email: значение должно соответствовать формату email (например: user@example.com)
        
        Синтаксис правил: правила разделяются символом | (вертикальная черта)
      */}
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          onBlur={() => validator.showMessageFor('email')}
        />
        {validator.message('email', email, 'required|email')}
      </div>

      {/* 
        Блок поля Password
        
        Правила валидации:
        - required: поле обязательно для заполнения
        - min:8: минимальная длина пароля - 8 символов
        
        Обоснование требования min:8:
        - Это минимальный рекомендованный стандарт безопасности для паролей
        - Увеличивает стойкость пароля к атакам методом перебора
      */}
      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onBlur={() => validator.showMessageFor('password')}
        />
        {validator.message('password', password, 'required|min:8')}
      </div>

      {/* 
        Кнопка отправки формы
        
        Атрибут disabled:
        - Вычисляется динамически через !validator.allValid()
        - allValid() возвращает true, только если все поля прошли валидацию
        - Инверсия (!) превращает это в условие блокировки кнопки
        - Кнопка активна (не disabled), только когда все поля валидны
        
        Преимущества такого подхода:
        - Улучшает UX (пользователь сразу видит, что форма заполнена некорректно)
        - Предотвращает отправку невалидных данных
        - Снижает нагрузку на сервер (меньше ошибочных запросов)
      */}
      <button type="submit" disabled={!validator.allValid()}>
        Register
      </button>

      {/* 
        Сообщение об успешной регистрации
        
        Условный рендеринг:
        - Отображается только если submitted === true
        - submitted устанавливается в true после успешной валидации и отправки
        - Использование && (короткое замыкание) - идиоматичный способ условного
          рендеринга в React
      */}
      {submitted && <p>Registration Successful!</p>}
    </form>
  );
};

export default RegistrationForm;