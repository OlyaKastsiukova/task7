export function getUser() {
  const user = JSON.parse(sessionStorage.getItem('user'));
  return user?.id ? user : null;
}

export function saveUser(name) {
  const user = { id: getUser()?.id || crypto.randomUUID(), name };
  sessionStorage.setItem('user', JSON.stringify(user));
  return user;
}
