/**
 * Генерирует простой MD5-подобный хеш для email (для браузера)
 */
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  // Генерируем 32-символьный hex (как MD5)
  const hex = Math.abs(hash).toString(16);
  return hex.padStart(32, '0').substring(0, 32);
}

/**
 * Генерирует URL аватара Gravatar на основе email
 * @param email - Email пользователя
 * @param size - Размер изображения (по умолчанию 200)
 * @param defaultType - Тип дефолтной аватарки: 'identicon', 'monsterid', 'wavatar', 'retro', 'robohash'
 */
export function getGravatarUrl(
  email: string | null | undefined,
  size: number = 200,
  defaultType: 'identicon' | 'monsterid' | 'wavatar' | 'retro' | 'robohash' = 'identicon'
): string {
  if (!email) {
    return `https://www.gravatar.com/avatar/?d=${defaultType}&s=${size}`;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const hash = simpleHash(normalizedEmail);
  
  return `https://www.gravatar.com/avatar/${hash}?d=${defaultType}&s=${size}`;
}

/**
 * Получает URL аватара пользователя (Firebase photoURL или Gravatar)
 */
export function getUserAvatarUrl(
  photoURL: string | null | undefined,
  email: string | null | undefined,
  size: number = 200
): string {
  if (photoURL) {
    return photoURL;
  }
  
  return getGravatarUrl(email, size);
}
