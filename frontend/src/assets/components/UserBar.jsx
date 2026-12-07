import { useAuth } from '../../context/AuthProvider';
import logoImage from '../icons/elderGymBroLogo.avif';

const UserBar = () => {
  const { userData, isLoggedIn } = useAuth();
  const progress = Math.round(userData.awards?.progress ?? 0);
  const level = userData.awards?.level ?? 1;

  return (
    <nav className="font-cthulhumbus fixed inset-x-0 top-0 z-50 mx-auto flex w-full max-w-2xl cursor-default items-center justify-between bg-gray-900 py-2 shadow-md select-none">
      <div className="grid w-full grid-cols-3">
        <div className="flex items-center">
          <img src={logoImage} alt="App Logo" className="mx-auto ml-5 w-10 sm:w-12 md:mx-auto md:w-24" />
        </div>
        {isLoggedIn ? (
          <div className="flex flex-col items-center justify-center">
            <div className="font-cthulhumbus mt-1 cursor-default bg-linear-to-br from-teal-500 to-green-800 bg-clip-text text-center text-xl/tight font-medium text-transparent sm:text-2xl/8 md:text-3xl/9">
              {userData.username || 'No username'}
            </div>
            <div className="font-cthulhumbus cursor-default bg-linear-to-br from-yellow-950 to-yellow-500 bg-clip-text text-center text-xl/tight font-medium text-nowrap text-transparent sm:text-2xl/8 md:text-3xl/9">
              {userData.awards?.title || 'No title'}
            </div>
          </div>
        ) : (
          <p className="text-center text-teal-700">Loading...</p>
        )}
        <div className="-mt-2 ml-12 flex flex-col items-center justify-center">
          <div className="mx-auto mt-3">
            {isLoggedIn ? (
              <div
                className="radial-progress border-2 border-teal-500 bg-sky-500/15 text-sm font-bold text-pink-800 sm:text-lg"
                style={{ '--value': progress, '--size': '3rem', '--thickness': '5px' }}
                role="progressbar"
                aria-valuenow={progress}
                aria-label={`Karma level ${level}`}>
                <span className="text-sky-400">{level}</span>
              </div>
            ) : (
              <p className="text-center text-teal-500">Loading...</p>
            )}
          </div>
          <p className="font-cthulhumbus pt-1 text-center text-xs text-teal-500">Karma</p>
        </div>
      </div>
    </nav>
  );
};

export default UserBar;
