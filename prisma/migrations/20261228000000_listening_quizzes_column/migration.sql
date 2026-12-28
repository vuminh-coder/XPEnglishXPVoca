-- Additive nullable quizzes payload for listening comprehension & dictation completion
ALTER TABLE "listening_lessons" ADD COLUMN IF NOT EXISTS "quizzes" JSONB;
