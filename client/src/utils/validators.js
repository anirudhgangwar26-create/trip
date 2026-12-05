export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error) return fallback;
  if (error.response?.data?.errors?.length > 0) {
    return error.response.data.errors.map((e) => e.message).join(', ');
  }
  return error.response?.data?.message || error.message || fallback;
}

export function isValidEmail(email) {
  return /^\S+@\S+\.\S+$/.test(String(email || '').trim());
}
