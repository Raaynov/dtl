import './style.sass'

// Конфигурация Telegram бота
const TG_BOT_TOKEN = '8379302640:AAHtIRidgDKDHvEwM6pqKOrAc8eo6x5KTd4'
const TG_CHAT_ID = '1083985663'

document.addEventListener('DOMContentLoaded', () => {
  const modal = document.getElementById('calcModal')
  const closeBtn = document.getElementById('modalClose')
  const overlay = document.getElementById('modalOverlay')
  const form = document.querySelector('.modal__form')
  const submitBtn = form ? form.querySelector('button[type="submit"]') : null

  // --- 1. Управление модальным окном ---
  const openModal = () => {
    if (!modal) return
    modal.classList.add('modal--active')
    document.body.style.overflow = 'hidden'
  }

  const closeModal = () => {
    if (!modal) return
    modal.classList.remove('modal--active')
    document.body.style.overflow = ''
  }

  // Перехватываем клики по всем кнопкам записи и расчетов
  document.addEventListener('click', (e) => {
    const target = e.target.closest('a[href="#calcModal"], .btn')
    
    if (target && !target.closest('.header') && !target.closest('.footer') && !target.classList.contains('modal__close') && !target.classList.contains('btn--full')) {
      e.preventDefault()
      openModal()
    }
  })

  if (closeBtn) closeBtn.addEventListener('click', closeModal)
  if (overlay) overlay.addEventListener('click', closeModal)

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal()
  })

  // --- 2. Отправка формы в Telegram ---
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault()

      // Собираем данные из полей
      const carModel = document.getElementById('carModel').value
      const serviceTypeSelect = document.getElementById('serviceType')
      const serviceTypeName = serviceTypeSelect.options[serviceTypeSelect.selectedIndex].text
      const userPhone = document.getElementById('userPhone').value

      // Форматируем красивый текст сообщения с эмодзи
      const message = `
🔥 <b>НОВАЯ ЗАЯВКА С САЙТА!</b> 🔥

🚘 <b>Авто:</b> ${carModel}
🛠 <b>Услуга:</b> ${serviceTypeName}
📞 <b>Телефон:</b> ${userPhone}
      `.trim()

      // Меняем состояние кнопки на время отправки
      const originalBtnText = submitBtn.textContent
      submitBtn.disabled = true
      submitBtn.textContent = 'ОТПРАВКА...'

      try {
        const response = await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            chat_id: TG_CHAT_ID,
            text: message,
            parse_mode: 'HTML'
          })
        })

        if (response.ok) {
          alert('🚀 Заявка успешно отправлена! Скоро свяжемся с вами.')
          form.reset()
          closeModal()
        } else {
          alert('❌ Ошибка при отправке. Попробуйте еще раз.')
        }
      } catch (error) {
        console.error('Ошибка отправки в TG:', error)
        alert('❌ Не удалось отправить заявку. Проверьте соединение.')
      } finally {
        submitBtn.disabled = false
        submitBtn.textContent = originalBtnText
      }
    })
  }
})