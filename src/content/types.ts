export type ExerciseKind = 'bestCapture' | 'moveToSquare' | 'multipleChoice' | 'spotBlunder';

export type Exercise = {
  id: string;
  kind: ExerciseKind;
  fen: string;
  prompt: string;
  correctMoves: string[];
  hint: string;
  hermSays?: string;
};

export type Lesson = {
  id: string;
  title: string;
  exercises: Exercise[];
};

export type Unit = {
  id: string;
  section: number;
  index: number;
  title: string;
  lessons: Lesson[];
  testLessonId: string;
};
