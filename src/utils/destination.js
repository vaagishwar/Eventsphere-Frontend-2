// Preserve event searches through the sign-in and email verification steps.
export function destination(role, from) {
  if (from?.pathname === '/events') return '/events' + (from.search || '');
  if (role === 'user' && /^\/events\/[a-f\d]{24}(\/book)?$/i.test(from?.pathname)) return from.pathname;
  return role === 'admin' ? '/admin' : role === 'organizer' ? '/organizer' : '/dashboard';
}
