import { useMsal } from '@azure/msal-react';
import { LogOut, Link2 } from 'lucide-react';

export default function Navbar() {
  const { instance, accounts } = useMsal();
  const account = accounts[0];

  const handleSignOut = () => {
    instance.logoutRedirect({ account });
  };

  const initials =
    account?.name
      ?.split(' ')
      .map(n => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() ?? '?';

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">

          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="bg-blue-600 rounded-lg p-1.5 flex-shrink-0">
              <Link2 className="h-5 w-5 text-white" />
            </div>
            <span className="font-semibold text-gray-900 text-lg tracking-tight">
              URL Shortener
            </span>
          </div>

          {/* User + sign-out */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <div
                className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-bold select-none"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="hidden sm:block text-right leading-tight">
                <p className="text-sm font-medium text-gray-900">{account?.name}</p>
                <p className="text-xs text-gray-500 truncate max-w-[200px]">{account?.username}</p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
