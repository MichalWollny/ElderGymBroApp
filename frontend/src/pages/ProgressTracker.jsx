import { useMemo, useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Container, MenuItem, Select } from '@mui/material';
import {
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from 'chart.js';
import { useAuth } from '../context/AuthProvider';
import { buildExerciseProgress } from '../utils/progressStats';
import cthuluprogress from '../assets/images/ProgressTracking.avif';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const axis = { ticks: { color: '#ffffff' }, grid: { color: '#374151' } };
const options = {
  scales: { y: { ...axis, beginAtZero: true }, x: axis },
  plugins: { legend: { labels: { color: '#ffffff' } } },
};

const ProgressTracker = () => {
  const { userData } = useAuth();
  const byExercise = useMemo(() => buildExerciseProgress(userData.progressTracking), [userData.progressTracking]);
  const exercises = Object.keys(byExercise);
  const [selected, setSelected] = useState('');
  const activeExercise = exercises.includes(selected) ? selected : (exercises[0] ?? '');
  const entries = activeExercise ? byExercise[activeExercise] : [];

  const data = {
    labels: entries.map((entry) => entry.date),
    datasets: [
      {
        label: `${activeExercise} top set weight (kg)`,
        data: entries.map((entry) => entry.weight),
        borderColor: 'rgba(94, 234, 212, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
        fill: true,
      },
    ],
  };

  return (
    <div className="min-h-screen overflow-auto bg-linear-to-br from-black to-blue-950 pt-20 pb-24">
      <div className="flex flex-row justify-center">
        <h2 className="font-cthulhumbus cursor-default bg-linear-to-br from-white to-gray-400 bg-clip-text py-2 text-center text-3xl/tight font-medium text-transparent sm:py-4 md:pt-8 md:text-4xl/10">
          Training progress
        </h2>
      </div>
      <div className="mx-auto mt-2 mb-6 flex size-5/6 items-center justify-center">
        <img src={cthuluprogress} alt="cthulu-progress" />
      </div>
      <Container className="h-full">
        {exercises.length > 0 ? (
          <>
            <Select
              value={activeExercise}
              onChange={(e) => setSelected(e.target.value)}
              className="mb-6 w-full"
              sx={{ color: '#db2777' }}>
              {exercises.map((exercise) => (
                <MenuItem key={exercise} value={exercise} sx={{ color: '#14b8a6' }}>
                  {exercise}
                </MenuItem>
              ))}
            </Select>
            <Line data={data} options={options} />
          </>
        ) : (
          <p className="rounded-lg border border-teal-800 bg-zinc-900/70 p-6 text-center text-slate-300">
            No logged exercises yet. Complete an exercise in your active workout to track your weight progression here.
          </p>
        )}
      </Container>
    </div>
  );
};

export default ProgressTracker;
