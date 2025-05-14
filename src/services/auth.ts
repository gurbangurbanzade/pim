const END_POINT = process.env.NEXT_PUBLIC_OMS_API_BASE_URL;

interface LoginCredentials {
  email: string;
  password: string;
}

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface LoginResponse {
  success: boolean;
  code?: number;
  data?: {
    token: string;
    user: User;
  };
}

export const login = async (data: LoginCredentials): Promise<LoginResponse> => {
  const response = await fetch(`${END_POINT}/auth/login`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) {
    return {
      success: false
    };
  }
  const responseData = await response.json();
  localStorage.setItem('user', JSON.stringify(responseData.user as User));
  document.cookie = `token=${responseData.token}; path=/`;
  document.cookie = `email=${(responseData.user as User).email}; path=/`;
  document.cookie = `name=${(responseData.user as User).name}; path=/`;
  return responseData;
};

export const logout = () => {
  document.cookie = 'token=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;';
};

export const resetPassword = async (data: { email: string }): Promise<any> => {
  const response = await fetch(`${END_POINT}/auth/reset-password/send-link`, {
    method: 'POST',
    body: JSON.stringify(data),
    headers: {
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) {
    return {
      success: false
    };
  }
  const responseData = await response.json();
  document.cookie = `token=${responseData.token}; path=/`;
  return response;
};
