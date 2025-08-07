export function isUnauthorizedError(error: any): boolean {
  return (
    error?.message?.includes("401") || error?.message?.includes("Unauthorized")
  );
}

export function isNetworkError(error: any): boolean {
  return (
    error?.message?.includes("Failed to fetch") ||
    error?.message?.includes("NetworkError")
  );
}

export function handleAuthError(error: any, redirectToLogin: () => void) {
  if (isUnauthorizedError(error)) {
    redirectToLogin();
    return true;
  }
  return false;
}
