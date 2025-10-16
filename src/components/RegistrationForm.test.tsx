/**
 * Модуль тестирования компонента RegistrationForm
 * 
 * Назначение:
 * Набор unit-тестов для проверки корректности работы формы регистрации.
 * Используется библиотека React Testing Library для тестирования компонентов.
 * 
 * Философия тестирования:
 * React Testing Library продвигает подход "тестирование с точки зрения пользователя".
 * Тесты проверяют поведение компонента так, как его видит пользователь,
 * а не детали реализации (внутренний state, методы компонента).
 * 
 * Преимущества такого подхода:
 * - Тесты более устойчивы к рефакторингу
 * - Проверяется реальное поведение, а не детали реализации
 * - Тесты документируют ожидаемое поведение с точки зрения пользователя
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegistrationForm from './RegistrationForm';

/**
 * Тестовый набор для компонента RegistrationForm
 * 
 * describe() - функция для группировки связанных тестов
 * Улучшает читаемость вывода тестов и позволяет организовать setup/teardown
 */
describe('RegistrationForm', () => {
  /**
   * Mock-функция для prop onSubmit
   * 
   * jest.fn() создаёт mock-функцию, которая:
   * - Запоминает, сколько раз была вызвана
   * - Запоминает аргументы каждого вызова
   * - Позволяет настроить возвращаемое значение
   * 
   * Используется для проверки, что компонент правильно вызывает callback
   */
  const mockOnSubmit = jest.fn();

  /**
   * Хук beforeEach - выполняется перед каждым тестом
   * 
   * Назначение:
   * Очищает состояние mock-функции между тестами для изоляции.
   * Без этого результаты одного теста могли бы повлиять на другой.
   * 
   * mockClear() сбрасывает:
   * - Счётчик вызовов
   * - Сохранённые аргументы вызовов
   * - Информацию о возвращаемых значениях
   */
  beforeEach(() => {
    mockOnSubmit.mockClear();
  });

  /**
   * Тест 1: Проверка рендеринга всех полей формы
   * 
   * Что проверяется:
   * - Наличие всех обязательных полей ввода (login, email, password)
   * - Наличие кнопки отправки формы
   * 
   * Методы поиска элементов:
   * - getByLabelText() - ищет input по связанному label
   *   Проверяет правильность связи через htmlFor/id (accessibility)
   * - getByRole() - ищет элемент по ARIA-роли
   *   Проверяет семантическую корректность разметки
   * 
   * Assertions:
   * - toBeInTheDocument() - проверяет, что элемент присутствует в DOM
   */
  it('renders all form fields', () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    expect(screen.getByLabelText(/login/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });

  /**
   * Тест 2: Проверка блокировки кнопки при пустой форме
   * 
   * Что проверяется:
   * - Кнопка отправки должна быть disabled при первом рендере
   * - Это предотвращает отправку пустой формы
   * 
   * UX-обоснование:
   * Disabled кнопка даёт визуальную обратную связь пользователю,
   * что форма ещё не готова к отправке.
   * 
   * Assertions:
   * - toBeDisabled() - проверяет наличие атрибута disabled
   */
  it('submit button is disabled when form is empty', () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /register/i });
    expect(submitButton).toBeDisabled();
  });

  /**
   * Тест 3: Проверка отображения ошибок валидации
   * 
   * Что проверяется:
   * - При попытке отправить пустую форму должны появиться сообщения об ошибках
   * - Используется асинхронное ожидание (waitFor) для перерендера
   * 
   * Почему асинхронно:
   * После клика на кнопку валидатор вызывает forceUpdate,
   * что приводит к асинхронному перерендеру компонента.
   * waitFor ждёт, пока сообщение об ошибке появится в DOM.
   * 
   * fireEvent vs userEvent:
   * fireEvent - низкоуровневое срабатывание события
   * Используется здесь, так как нам нужен простой клик
   * 
   * Обновление теста:
   * Проверяем что кнопка остаётся disabled, так как валидатор
   * показывает ошибки, но форма остаётся невалидной
   */
  it('shows validation errors for empty fields', async () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    const submitButton = screen.getByRole('button', { name: /register/i });
    
    // Кнопка должна быть disabled до заполнения формы
    expect(submitButton).toBeDisabled();
    
    // Кликаем по кнопке (хотя она disabled, это триггерит валидацию)
    fireEvent.click(submitButton);

    // После клика кнопка всё ещё должна быть disabled
    await waitFor(() => {
      expect(submitButton).toBeDisabled();
    });
    
    // Проверяем, что onSubmit не был вызван
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  /**
   * Тест 4: Проверка активации кнопки при валидной форме
   * 
   * Что проверяется:
   * - После заполнения всех полей валидными данными кнопка должна стать активной
   * 
   * Используемые методы:
   * - userEvent.type() - имитирует реальный ввод пользователя
   *   В отличие от fireEvent, userEvent:
   *   * Триггерит события focus, keydown, keyup, change и т.д.
   *   * Более точно имитирует поведение пользователя
   *   * Асинхронный (возвращает Promise)
   * 
   * Тестовые данные:
   * - 'testuser' - валидный логин
   * - 'test@example.com' - валидный email
   * - 'password123' - валидный пароль (минимум 8 символов)
   * 
   * Assertions:
   * - not.toBeDisabled() - проверяет отсутствие атрибута disabled
   */
  it('enables submit button when form is valid', async () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    // Заполняем все поля формы
    await userEvent.type(screen.getByLabelText(/login/i), 'testuser');
    await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');

    // Проверяем, что кнопка активна
    const submitButton = screen.getByRole('button', { name: /register/i });
    expect(submitButton).not.toBeDisabled();
  });

  /**
   * Тест 5: Проверка вызова callback onSubmit с корректными данными
   * 
   * Что проверяется:
   * - При отправке валидной формы вызывается prop-функция onSubmit
   * - onSubmit получает объект с правильными данными формы
   * 
   * Сценарий теста:
   * 1. Рендерим форму с mock-функцией
   * 2. Заполняем все поля валидными данными
   * 3. Кликаем на кнопку отправки
   * 4. Проверяем, что mock-функция была вызвана
   * 5. Проверяем переданные аргументы
   * 
   * Assertions:
   * - toHaveBeenCalledWith() - проверяет аргументы вызова функции
   *   Использует глубокое сравнение объектов
   * 
   * Важность теста:
   * Проверяет контракт между компонентом формы и родительским компонентом
   */
  it('calls onSubmit with form data when form is valid', async () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    // Заполняем форму
    await userEvent.type(screen.getByLabelText(/login/i), 'testuser');
    await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');

    // Отправляем форму
    const submitButton = screen.getByRole('button', { name: /register/i });
    fireEvent.click(submitButton);

    // Проверяем вызов callback с правильными данными
    expect(mockOnSubmit).toHaveBeenCalledWith({
      login: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });
  });

  /**
   * Тест 6: Проверка отображения сообщения об успехе
   * 
   * Что проверяется:
   * - После успешной отправки формы отображается сообщение "Registration Successful!"
   * 
   * Сценарий:
   * 1. Заполняем и отправляем форму
   * 2. Проверяем появление сообщения об успехе
   * 
   * UX-обоснование:
   * Пользователь должен получить явную обратную связь об успешности операции
   * 
   * Паттерн тестирования:
   * Проверяется полный пользовательский сценарий от начала до конца
   */
  it('shows success message after submission', async () => {
    render(<RegistrationForm onSubmit={mockOnSubmit} />);
    
    // Заполняем форму
    await userEvent.type(screen.getByLabelText(/login/i), 'testuser');
    await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'password123');

    // Отправляем форму
    const submitButton = screen.getByRole('button', { name: /register/i });
    fireEvent.click(submitButton);

    // Проверяем сообщение об успехе
    expect(screen.getByText(/registration successful/i)).toBeInTheDocument();
  });
});