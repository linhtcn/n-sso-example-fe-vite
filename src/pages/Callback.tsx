import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CasdoorSDK, ServerUrl } from '../lib/casdoor';
import { AuthCallback } from 'casdoor-react-sdk';

export default function CallbackPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  return (
    <AuthCallback
      sdk={CasdoorSDK}
      serverUrl={ServerUrl}
      saveTokenFromResponse={(res: any) => {
        /** Support both axios-like and plain-object response shapes. */
        const data = res?.data ?? res;
        if (!data?.accessToken) {
          throw new Error('No accessToken returned from server');
        }

        login(data);
        navigate('/dashboard');
      }}
      isGetTokenSuccessful={(res: any) => {
        const data = res?.data ?? res;
        return Boolean(data?.accessToken);
      }}
    />
  );
}
