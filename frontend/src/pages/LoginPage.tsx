import { useMsal } from '@azure/msal-react';
import { Link2 } from 'lucide-react';
import { loginRequest } from '../auth/authConfig';

export default function LoginPage() {
  const { instance } = useMsal();

  const handleSignIn = () => {
    instance.loginRedirect(loginRequest);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 w-full max-w-sm p-8">

        {/* Logo */}
        <div className="flex justify-center mb-6">
          <div className="bg-blue-600 rounded-2xl p-4 shadow-md shadow-blue-200">
            <Link2 className="h-8 w-8 text-white" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 text-center">URL Shortener</h1>
        <p className="text-sm text-gray-500 text-center mt-2 leading-relaxed">
          Sign in with your organisation account to manage shortened links.
        </p>

        {/* Sign-in button */}
        <button
          onClick={handleSignIn}
          className="mt-7 w-full flex items-center justify-center gap-3 bg-[#0078d4] hover:bg-[#106ebe] text-white font-semibold py-2.5 px-4 rounded-lg transition-colors shadow-sm"
        >
          {/* Microsoft logo */}
          <svg width="20" height="20" viewBox="0 0 23 23" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path fill="#f25022" d="M1 1h10v10H1z" />
            <path fill="#7fba00" d="M12 1h10v10H12z" />
            <path fill="#00a4ef" d="M1 12h10v10H1z" />
            <path fill="#ffb900" d="M12 12h10v10H12z" />
          </svg>
          Sign in with Microsoft
        </button>

        <p className="text-xs text-gray-400 text-center mt-5">
          Secured by Microsoft Entra ID single sign-on
        </p>
      </div>
    </div>
  );
}
