export const GOOGLE_CONFIG = {
  // TODO: Replace these with your actual credentials from Google Cloud Console
  // 1. Go to https://console.cloud.google.com/
  // 2. Create a project or select existing one
  // 3. Enable Google+ API
  // 4. Go to Credentials > Create Credentials > OAuth client ID
  // 5. Choose Web application
  // 6. Add http://localhost:3000/api/auth/google/callback as Authorized redirect URI
  // 7. Copy the Client ID and Client Secret to your environment variables
  clientId: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  redirectUri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3000/api/auth/google/callback',
  scopes: ['email', 'profile'],
};

export const getGoogleAuthUrl = (role: string) => {
  if (!GOOGLE_CONFIG.clientId) {
    throw new Error('GOOGLE_CLIENT_ID environment variable is not set');
  }
  
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.append('client_id', GOOGLE_CONFIG.clientId);
  url.searchParams.append('redirect_uri', GOOGLE_CONFIG.redirectUri);
  url.searchParams.append('response_type', 'code');
  url.searchParams.append('scope', GOOGLE_CONFIG.scopes.join(' '));
  url.searchParams.append('access_type', 'offline');
  url.searchParams.append('prompt', 'consent');
  url.searchParams.append('state', role);
  return url.toString();
}; 