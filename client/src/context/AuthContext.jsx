import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export const translations = {
  en: {
    brandTitle: 'ASR FinGame Simulator',
    brandSubtitle: 'Alluri Sitharama Raju District Financial Literacy',
    login: 'Log In',
    register: 'Register',
    logout: 'Log Out',
    profile: 'Profile',
    dashboard: 'Dashboard',
    student: 'Student',
    teacher: 'Teacher / Facilitator',
    admin: 'Administrator',
    virtualBalance: 'Virtual Cash Balance',
    knowledgePoints: 'Knowledge Points',
    fullName: 'Full Name',
    email: 'Email Address',
    username: 'Username',
    password: 'Password',
    role: 'Account Role',
    schoolOrCollege: 'School / College (ITDA / ASR)',
    preferredLanguage: 'Language',
    bio: 'Bio / About You',
    loginButton: 'Sign In to Simulator',
    registerButton: 'Create Free Student/Teacher Account',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    updateSuccess: 'Profile updated successfully!',
    noticeVirtual: 'Educational Simulator: All money shown is 100% virtual.',
  },
  te: {
    brandTitle: 'ASR ఫిన్‌గేమ్ సిమ్యులేటర్',
    brandSubtitle: 'అల్లూరి సీతారామరాజు జిల్లా ఆర్థిక అక్షరాస్యత వేదిక',
    login: 'లాగిన్',
    register: 'నమోదు చేసుకోండి',
    logout: 'లాగ్ అవుట్',
    profile: 'నా ప్రొఫైల్',
    dashboard: 'డాష్‌బోర్డ్',
    student: 'విద్యార్థి',
    teacher: 'ఉపాధ్యాయుడు / ఫెసిలిటేటర్',
    admin: 'అడ్మినిస్ట్రేటర్',
    virtualBalance: 'వర్చువల్ నగదు బ్యాలెన్స్',
    knowledgePoints: 'నాలెడ్జ్ పాయింట్లు',
    fullName: 'పూర్తి పేరు',
    email: 'ఈమెయిల్ చిరునామా',
    username: 'యూజర్‌నేమ్',
    password: 'పాస్‌వర్డ్',
    role: 'ఖాతా రకం',
    schoolOrCollege: 'పాఠశాల / కళాశాల (ITDA / ASR)',
    preferredLanguage: 'భాష',
    bio: 'మీ గురించి (బయో)',
    loginButton: 'సిమ్యులేటర్‌లోకి ప్రవేశించండి',
    registerButton: 'ఉచిత ఖాతా సృష్టించండి',
    dontHaveAccount: 'ఇంకా ఖాతా లేదా?',
    alreadyHaveAccount: 'ఇప్పటికే ఖాతా ఉందా?',
    saveChanges: 'మార్పులను భద్రపరచండి',
    cancel: 'రద్దు చేయండి',
    updateSuccess: 'ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది!',
    noticeVirtual: 'విద్యా ప్రయోజనాల సిమ్యులేటర్: ఇక్కడ ఉపయోగించే డబ్బు పూర్తిగా వర్చువల్ (కల్పితం).',
  },
};

const getAuthFailureMessage = (response, message, action) => {
  if (action === 'login') {
    if (response.status === 400) return 'Enter your email/username and password.';
    if (response.status === 401) return 'Invalid email/username or password.';
    if (response.status === 403) return 'This account is not active. Please contact your administrator.';
    if (response.status === 404) return 'The sign-in endpoint was not found. Restart the ASR FinGame API and try again.';
    if (response.status >= 500) return 'The sign-in service is temporarily unavailable. Please try again in a moment.';
    return 'Unable to sign in right now. Please try again.';
  }

  if (response.status === 409) return 'An account with this email address or username already exists.';
  if (response.status === 404) return 'The registration endpoint was not found. Restart the ASR FinGame API and try again.';
  if (response.status >= 500) return 'The registration service is temporarily unavailable. Please try again in a moment.';
  if (response.status === 400) {
    if (/admin/i.test(message)) {
      return 'Administrator accounts are provisioned by an authorized administrator. Choose Student or Teacher.';
    }
    if (/password/i.test(message)) return 'Password must be at least 6 characters long.';
    if (/required/i.test(message)) return 'Complete all required fields and try again.';
  }
  return 'Unable to create your account right now. Please check your details and try again.';
};

const readAuthResponse = async (response, action) => {
  let data;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      throw new Error(getAuthFailureMessage(response, '', action));
    }
    throw new Error(action === 'login'
      ? 'Unable to sign in right now. Please try again.'
      : 'Unable to create your account right now. Please try again.');
  }

  if (!response.ok) {
    throw new Error(getAuthFailureMessage(
      response,
      typeof data?.message === 'string' ? data.message : '',
      action
    ));
  }

  if (!data?.data?.user || !data.data.accessToken || !data.data.refreshToken) {
    throw new Error(action === 'login'
      ? 'Unable to sign in right now. Please try again.'
      : 'Unable to create your account right now. Please try again.');
  }

  return data;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('asr_access_token') || null);
  const [refreshToken, setRefreshToken] = useState(localStorage.getItem('asr_refresh_token') || null);
  const [lang, setLang] = useState(localStorage.getItem('asr_lang') || 'te');
  const [loading, setLoading] = useState(true);

  const t = translations[lang] || translations.en;

  const toggleLanguage = () => {
    const nextLang = lang === 'te' ? 'en' : 'te';
    setLang(nextLang);
    localStorage.setItem('asr_lang', nextLang);
  };

  // Fetch current user if token exists
  useEffect(() => {
    const fetchUser = async () => {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/v1/users/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setUser(data.data.user);
          if (data.data.user.preferredLanguage) {
            setLang(data.data.user.preferredLanguage);
          }
        } else if (res.status === 401 && refreshToken) {
          // Attempt refresh
          const refreshed = await refreshAccessToken();
          if (!refreshed) {
            logout();
          }
        } else {
          logout();
        }
      } catch (err) {
        console.error('Failed to authenticate session:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [token]);

  const refreshAccessToken = async () => {
    try {
      const res = await fetch('/api/v1/auth/refresh', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.data.accessToken);
        localStorage.setItem('asr_access_token', data.data.accessToken);
        return true;
      }
    } catch (e) {
      console.error('Error refreshing token:', e);
    }
    return false;
  };

  const login = async (identifier, password) => {
    let res;
    try {
      res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      });
    } catch {
      throw new Error('Unable to reach the sign-in service. Check your connection and try again.');
    }

    const data = await readAuthResponse(res, 'login');
    setUser(data.data.user);
    setToken(data.data.accessToken);
    setRefreshToken(data.data.refreshToken);
    localStorage.setItem('asr_access_token', data.data.accessToken);
    localStorage.setItem('asr_refresh_token', data.data.refreshToken);
    if (data.data.user.preferredLanguage) {
      setLang(data.data.user.preferredLanguage);
      localStorage.setItem('asr_lang', data.data.user.preferredLanguage);
    }
    return data.data.user;
  };

  const register = async (formData) => {
    if (!['student', 'teacher'].includes(formData.role)) {
      throw new Error('Choose Student or Teacher / Facilitator to continue.');
    }

    let res;
    try {
      res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
    } catch {
      throw new Error('Unable to reach the registration service. Check your connection and try again.');
    }

    const data = await readAuthResponse(res, 'register');
    setUser(data.data.user);
    setToken(data.data.accessToken);
    setRefreshToken(data.data.refreshToken);
    localStorage.setItem('asr_access_token', data.data.accessToken);
    localStorage.setItem('asr_refresh_token', data.data.refreshToken);
    return data.data.user;
  };

  const logout = async () => {
    try {
      if (refreshToken) {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch (e) {
      // Continue client cleanup
    } finally {
      setUser(null);
      setToken(null);
      setRefreshToken(null);
      localStorage.removeItem('asr_access_token');
      localStorage.removeItem('asr_refresh_token');
    }
  };

  const updateProfile = async (updates) => {
    const res = await fetch('/api/v1/users/me', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || 'Update failed');
    }

    setUser(data.data.user);
    if (updates.preferredLanguage) {
      setLang(updates.preferredLanguage);
      localStorage.setItem('asr_lang', updates.preferredLanguage);
    }
    return data.data.user;
  };

  const refreshUser = async () => {
    if (!token) {
      throw new Error('You must be signed in to refresh your profile.');
    }

    const res = await fetch('/api/v1/users/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok || !data?.data?.user) {
      throw new Error(data?.message || 'Unable to refresh your account details.');
    }

    setUser(data.data.user);
    return data.data.user;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        lang,
        t,
        loading,
        login,
        register,
        logout,
        updateProfile,
        refreshUser,
        toggleLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
