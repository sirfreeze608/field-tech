import { UserManager, User } from 'oidc-client-ts';
import { useState, useEffect, useCallback } from 'react';
import type { User as FieldTechUser, UserRole } from '../types';

// OAuth 2.0 Configuration
const oidcConfig = {
  authority: process.env.VITE_OIDC_AUTHORITY || 'https://login.microsoftonline.com/common',
  client_id: process.env.VITE_OIDC_CLIENT_ID || 'your-client-id',
  redirect_uri: process.env.VITE_OIDC_REDIRECT_URI || 'http://localhost:5173/auth/callback',
  response_type: 'code',
  scope: 'openid profile email',
  post_logout_redirect_uri: process.env.VITE_OIDC_POST_LOGOUT_REDIRECT_URI || 'http://localhost:5173',
  automaticSilentRenew: true,
  silent_redirect_uri: process.env.VITE_OIDC_SILENT_REDIRECT_URI || 'http://localhost:5173/auth/silent-callback',
};

export class AuthService {
  private userManager: UserManager;

  constructor() {
    this.userManager = new UserManager(oidcConfig);
  }

  async login(): Promise<void> {
    try {
      await this.userManager.signinRedirect();
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async loginCallback(): Promise<FieldTechUser | null> {
    try {
      const oidcUser = await this.userManager.signinRedirectCallback();
      return this.mapOidcUserToFieldTechUser(oidcUser);
    } catch (error) {
      console.error('Login callback failed:', error);
      return null;
    }
  }

  async logout(): Promise<void> {
    try {
      await this.userManager.signoutRedirect();
    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  }

  async getCurrentUser(): Promise<FieldTechUser | null> {
    try {
      const oidcUser = await this.userManager.getUser();
      return oidcUser ? this.mapOidcUserToFieldTechUser(oidcUser) : null;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  async getAccessToken(): Promise<string | null> {
    try {
      const oidcUser = await this.userManager.getUser();
      return oidcUser?.access_token || null;
    } catch (error) {
      console.error('Failed to get access token:', error);
      return null;
    }
  }

  private mapOidcUserToFieldTechUser(oidcUser: User): FieldTechUser {
    // Extract role from claims or use default
    const roleClaim = oidcUser.profile?.role || oidcUser.profile?.roles;
    let role: UserRole = 'technician'; // default role
    
    if (Array.isArray(roleClaim)) {
      // Map Azure AD roles to Field Tech roles
      if (roleClaim.includes('admin')) role = 'admin';
      else if (roleClaim.includes('manager')) role = 'manager';
      else if (roleClaim.includes('dispatcher')) role = 'dispatcher';
      else if (roleClaim.includes('technician')) role = 'technician';
    } else if (typeof roleClaim === 'string') {
      if (roleClaim.includes('admin')) role = 'admin';
      else if (roleClaim.includes('manager')) role = 'manager';
      else if (roleClaim.includes('dispatcher')) role = 'dispatcher';
      else if (roleClaim.includes('technician')) role = 'technician';
    }

    // Extract skills from claims or use empty array
    const skills = oidcUser.profile?.skills || 
                  oidcUser.profile?.extension_skills || 
                  [];

    return {
      id: (oidcUser.profile?.sub || oidcUser.profile?.oid || 'unknown') as string,
      email: (oidcUser.profile?.email || oidcUser.profile?.preferred_username || '') as string,
      name: (oidcUser.profile?.name || 
              (oidcUser.profile?.given_name && oidcUser.profile?.family_name 
                ? `${oidcUser.profile.given_name} ${oidcUser.profile.family_name}` 
                : 'Unknown User')) as string,
      role,
      skills: Array.isArray(skills) ? skills : [skills].filter(Boolean),
      location: undefined, // Will be set separately
      contact: {
        phone: oidcUser.profile?.phone_number as string || oidcUser.profile?.extension_phone_number as string,
        slack: oidcUser.profile?.extension_slack as string,
      },
      avatar: oidcUser.profile?.picture as string || oidcUser.profile?.avatar as string,
      isActive: true,
      clockedIn: false,
    };
  }

  // Listen for authentication events
  onUserLoaded(callback: (user: FieldTechUser) => void): () => void {
    const handleUserLoaded = async (oidcUser: User) => {
      const fieldTechUser = this.mapOidcUserToFieldTechUser(oidcUser);
      callback(fieldTechUser);
    };

    this.userManager.events.addUserLoaded(handleUserLoaded);
    
    // Return cleanup function
    return () => {
      this.userManager.events.removeUserLoaded(handleUserLoaded);
    };
  }

  onUserUnloaded(callback: () => void): () => void {
    this.userManager.events.addUserUnloaded(callback);
    
    return () => {
      this.userManager.events.removeUserUnloaded(callback);
    };
  }

  onAccessTokenExpired(callback: () => void): () => void {
    this.userManager.events.addAccessTokenExpired(callback);
    
    return () => {
      this.userManager.events.removeAccessTokenExpired(callback);
    };
  }
}

// Create singleton instance
export const authService = new AuthService();

// Authentication hook for React components
export const useAuth = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<FieldTechUser | null>(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsAuthenticated(true);
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initAuth();

    // Set up event listeners
    const unsubscribeUserLoaded = authService.onUserLoaded((fieldTechUser) => {
      setUser(fieldTechUser);
      setIsAuthenticated(true);
      setIsLoading(false);
    });

    const unsubscribeUserUnloaded = authService.onUserUnloaded(() => {
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    });

    return () => {
      unsubscribeUserLoaded();
      unsubscribeUserUnloaded();
    };
  }, []);

  const login = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.login();
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await authService.logout();
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  }, []);

  return {
    isLoading,
    isAuthenticated,
    user,
    login,
    logout,
  };
};
