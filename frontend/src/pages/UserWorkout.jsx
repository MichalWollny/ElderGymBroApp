import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import Confetti from 'react-confetti';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthProvider';
import Carousel from '../assets/components/Carousel';
import UserActiveExercise from './UserActiveExercise';
import { exerciseImage } from '../utils/images';
import doneImage from '../assets/images/finished.avif';

const UserWorkout = () => {
  const { userData, completeExercise, skipExercise } = useAuth();
  const navigate = useNavigate();
  const sliderRef = useRef(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [sessionKarma, setSessionKarma] = useState(0);

  const session = userData.workoutSession;
  if (!session || !session.exercises?.length) return <div>Loading...</div>;

  const { exercises, activeWorkoutId, splitDay, completedExerciseIds = [], skippedExerciseIds = [], isCompleted } =
    session;
  const safeIndex = Math.min(selectedIndex, exercises.length - 1);
  const exercise = exercises[safeIndex];
  const doneIds = new Set([...completedExerciseIds, ...skippedExerciseIds]);
  const maxKarma = exercises.length * 10;

  const advanceToNext = (currentIndex) => {
    if (currentIndex < exercises.length - 1) sliderRef.current?.slickGoTo(currentIndex + 1);
  };

  const handleComplete = async (sets) => {
    try {
      const { karma } = await completeExercise(activeWorkoutId, {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        sets,
      });
      if (karma > 0) {
        setSessionKarma((k) => k + karma);
        toast.success(`✨ ${karma} dark blessings received!`, { autoClose: 2000 });
      } else {
        toast.info('Sets updated!', { autoClose: 1500 });
      }
      advanceToNext(safeIndex);
    } catch {
      toast.error('Could not save this exercise');
    }
  };

  const handleSkip = async () => {
    try {
      await skipExercise(activeWorkoutId, exercise.id);
      advanceToNext(safeIndex);
    } catch {
      toast.error('Could not skip this exercise');
    }
  };

  return (
    <div className="font-cthulhumbus flex min-h-screen flex-col items-center bg-linear-to-br from-black to-blue-950 pt-0">
      <div className="fixed inset-x-0 top-0 z-50 mx-auto max-w-2xl bg-black p-0 text-center text-white shadow-md">
        <div className="flex items-center justify-center">
          <span className="mr-2">Karma</span>
          <progress className="progress progress-accent w-56" value={sessionKarma} max={maxKarma}></progress>
          <span className="ml-2">+ {sessionKarma} pts</span>
        </div>
      </div>
      <div className="mt-6 w-full max-w-screen-sm">
        <h2 className="font-cthulhumbus px-4 py-2 text-center text-xl text-white">
          Exercise List{splitDay ? ` — Day ${splitDay}` : ''}
        </h2>
        <div className="pb-6">
          <Carousel className="max-w-full" ref={sliderRef} beforeChange={(_, next) => setSelectedIndex(next)}>
            {exercises.map((ex) => (
              <div key={ex.id} className="carousel-item flex flex-col items-center px-2">
                <img
                  src={exerciseImage(ex.name)}
                  alt={ex.name}
                  className={`h-auto w-full max-w-xs rounded-md ${doneIds.has(ex.id) ? 'grayscale' : ''}`}
                />
                <p className="mt-2 text-center text-xs text-white">{ex.name}</p>
              </div>
            ))}
          </Carousel>
        </div>
      </div>
      <UserActiveExercise
        key={exercise.id}
        exercise={exercise}
        isCompleted={doneIds.has(exercise.id)}
        onComplete={handleComplete}
        onSkip={handleSkip}
      />
      {isCompleted && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75">
          <Confetti
            width={window.innerWidth}
            height={window.innerHeight}
            numberOfPieces={1000}
            recycle={false}
            className="absolute inset-0"
          />
          <div className="relative z-10 w-full max-w-sm rounded-lg bg-white p-6 shadow-lg">
            <h2 className="text-center text-2xl font-bold text-green-500">Well done!</h2>
            <p className="mt-4 text-center text-green-500">
              You have completed today&apos;s exercises{splitDay ? ` (Day ${splitDay})` : ''}.
            </p>
            <p className="pb-4 text-center text-green-500">Total Karma Points Collected: {sessionKarma}</p>
            <img src={doneImage} alt="Well done" className="mx-auto mb-4 size-32" />
            <button
              type="button"
              className="mt-6 w-full rounded-md bg-green-500 py-2 text-white"
              onClick={() => navigate('/home')}>
              Completed
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserWorkout;
