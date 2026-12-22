import { getOrderPromotion } from '@/lib/order-promotion';

interface TelegramConsultationNotification {
  consultationId: string;
  name: string;
  contactMethod: 'telegram' | 'whatsapp' | 'phone';
  contactInfo: string;
  message?: string;
}

interface TelegramNotification {
  orderId: string;
  customerName: string;
  customerContact?: string;
  contactMethod?: 'phone' | 'telegram' | 'whatsapp';
  totalAmount: number;
  items: Array<{
    name: string;
    slug?: string;
    quantity: number;
    price: number;
  }>;
  comment?: string;
  professionalLaunchRequested?: boolean;
  deliveryMethod: 'delivery' | 'pickup';
  deliveryAddress?: string;
  deliveryCost: number;
  distanceFromMKAD?: number; // расстояние от МКАД в км
  discountAmount?: number; // сумма скидки
  subtotalAmount?: number; // сумма товаров без скидки
}

export async function sendConsultationNotification(
  consultation: TelegramConsultationNotification
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('Telegram bot token or chat ID not configured');
    return;
  }

  const contactMethodText = {
    phone: '📞 Телефон',
    telegram: '📱 Telegram',
    whatsapp: '📱 WhatsApp',
  }[consultation.contactMethod];

  const messageText = consultation.message
    ? `\n\n💬 Комментарий: ${consultation.message}`
    : '';

  const message = `
🎆 *Новая заявка на консультацию!*

🆔 ID: #${consultation.consultationId.slice(0, 8)}
👤 Имя: ${consultation.name}
${contactMethodText}: ${consultation.contactInfo}${messageText}

⏰ Время: ${new Date().toLocaleString('ru-RU')}
  `.trim();

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'Markdown',
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error('Telegram API error details:', {
        status: response.status,
        error_code: result.error_code,
        description: result.description,
        chat_id: chatId,
        bot_token_length: botToken.length,
      });
      throw new Error(
        `Telegram API error: ${response.status} - ${result.description}`
      );
    }

    console.log('Consultation notification sent successfully');
  } catch (error) {
    console.error('Failed to send consultation notification:', error);
    // Не прерываем процесс создания заявки из-за ошибки Telegram
  }
}

export async function sendTelegramNotification(order: TelegramNotification) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    console.warn('Telegram bot token or chat ID not configured');
    return;
  }

  const itemsText = order.items
    .map(
      item =>
        `• ${item.name} - ${item.quantity} шт. × ${item.price.toLocaleString('ru-RU')} ₽`
    )
    .join('\n');

  const contactMethodText = order.contactMethod
    ? `\n📱 Способ связи: ${order.contactMethod === 'telegram' ? 'Telegram' : order.contactMethod === 'whatsapp' ? 'WhatsApp' : 'Телефон'}: ${order.customerContact || 'Не указан'}`
    : '';

  const commentText = order.comment ? `\n💬 Комментарий: ${order.comment}` : '';

  const professionalLaunchText = order.professionalLaunchRequested
    ? '\n🎆 Запуск салютов: *Да* \n⚠️ Обсудить детали и стоимость запуска салютов'
    : '';

  const deliveryText =
    order.deliveryMethod === 'pickup'
      ? '\n🏬 **Самовывоз** (бесплатно)\n📍 улица Агрогородок, вл31, деревня Чёрное, городской округ Балашиха, Московская область'
      : `\n🚚 **Доставка** - ${order.deliveryCost.toLocaleString('ru-RU')} ₽${order.deliveryAddress ? `\n📍 ${order.deliveryAddress}` : '\n📍 _Адрес не указан. Необходимо уточнить_'}`;

  const distanceFromMKADText = order.distanceFromMKAD
    ? `\n🚗 Расстояние от МКАД: ${order.distanceFromMKAD} км`
    : '';

  const { hasGift, discount } = getOrderPromotion(order.items);
  const giftInfo = hasGift ? '\n🎁 *Бонусы:* подарок включен' : '';
  const discountAmount = order.discountAmount ?? discount;
  const discountInfo = discountAmount > 0 ? `\n💰 *Скидка:* -${discountAmount.toLocaleString('ru-RU')} ₽` : '';

  const message = `
🎆 *Новый заказ!*

🆔 Заказ: #${order.orderId.slice(0, 8)}
👤 Клиент: ${order.customerName}
${contactMethodText}

🛒 *Товары:*
${itemsText}

${deliveryText}${distanceFromMKADText}${giftInfo}${discountInfo}${commentText}${professionalLaunchText}

💰 *Итого: ${order.totalAmount.toLocaleString('ru-RU')} ₽*

⏰ Время: ${new Date().toLocaleString('ru-RU')}
  `.trim();

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'Markdown',
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error('Telegram API error details:', {
        status: response.status,
        error_code: result.error_code,
        description: result.description,
        chat_id: chatId,
        bot_token_length: botToken.length,
      });
      throw new Error(
        `Telegram API error: ${response.status} - ${result.description}`
      );
    }

    console.log('Telegram notification sent successfully');
  } catch (error) {
    console.error('Failed to send Telegram notification:', error);
    // Не прерываем процесс создания заказа из-за ошибки Telegram
    // Заказ должен быть создан даже если уведомление не отправилось
  }
}

export async function sendOrderStatusUpdate(
  orderId: string,
  status: string,
  customerName: string
) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!botToken || !chatId) {
    return;
  }

  const statusEmoji =
    {
      in_progress: '🔄',
      completed: '✅',
      cancelled: '❌',
    }[status] || '📝';

  const statusText =
    {
      in_progress: 'В обработке',
      completed: 'Завершен',
      cancelled: 'Отменен',
    }[status] || status;

  const message = `
${statusEmoji} *Обновление статуса заказа*

🆔 Заказ: #${orderId.slice(0, 8)}
👤 Клиент: ${customerName}
📊 Статус: ${statusText}

⏰ Время: ${new Date().toLocaleString('ru-RU')}
  `.trim();

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${botToken}/sendMessage`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chat_id: chatId,
          text: message,
          parse_mode: 'Markdown',
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Telegram API error: ${response.status}`);
    }
  } catch (error) {
    console.error('Failed to send status update notification:', error);
  }
}
