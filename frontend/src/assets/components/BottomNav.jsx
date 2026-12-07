import { Link, useLocation } from 'react-router';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import BarChartIcon from '@mui/icons-material/BarChart';
import EmojiEventsOutlinedIcon from '@mui/icons-material/EmojiEventsOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutlined';

const navItems = [
  { label: 'Home', icon: <HomeOutlinedIcon />, path: '/home' },
  { label: 'Workouts', icon: <FitnessCenterIcon />, path: '/workouts' },
  { label: 'Progress', icon: <BarChartIcon />, path: '/progress' },
  { label: 'Trophies', icon: <EmojiEventsOutlinedIcon />, path: '/trophys' },
  { label: 'Profile', icon: <PersonOutlineIcon />, path: '/profile' },
];

const BottomNav = () => {
  const { pathname } = useLocation();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-16 w-full max-w-2xl items-center justify-around rounded-t-3xl bg-gray-900 shadow-md">
      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`flex flex-col items-center text-xs ${item.path === pathname ? 'text-teal-300' : 'text-gray-400'}`}>
          <div className="flex items-center justify-center text-2xl">{item.icon}</div>
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  );
};

export default BottomNav;
