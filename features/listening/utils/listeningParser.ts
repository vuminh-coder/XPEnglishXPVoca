export interface WordAlignment {
  word: string;
  offset: number; // in milliseconds from sentence start
}

export interface TranscriptSentence {
  sentenceId?: string;
  id?: number | string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  duration?: number; // in seconds
  text: string;
  vietnamese: string;
  translation?: string;
  ipa?: string;
  speaker?: string;
  words?: WordAlignment[];
  wordTimings?: { word: string; start: number; end: number }[];
}

export interface VocabularyItem {
  word: string;
  ipa?: string;
  pos?: string;
  vietnamese: string;
  meaning?: string;
  englishDef?: string;
  example?: string;
}

export interface ListeningQuiz {
  id?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface ListeningLesson {
  id: string;
  title: string;
  audioUrl?: string;
  audio_url?: string;
  imageUrl?: string;
  level?: string;
  accent?: string;
  voice?: string;
  emotion?: string;
  duration?: string;
  category?: string;
  tags?: string[];
  vocabularyList?: VocabularyItem[];
  vocabList?: VocabularyItem[];
  vocabulary?: VocabularyItem[];
  transcript?: TranscriptSentence[];
  quizzes?: ListeningQuiz[];
  quizList?: ListeningQuiz[];
}

/**
 * Helper to convert timestamp [mm:ss.SS] or [mm:ss] to seconds
 */
function parseTimestampToSeconds(timestamp: string): number {
  const parts = timestamp.split(":");
  if (parts.length < 2) return 0;
  
  const minutes = parseInt(parts[0], 10);
  const secondsWithMs = parts[1];
  
  const secParts = secondsWithMs.split(".");
  const seconds = parseInt(secParts[0], 10);
  let ms = 0;
  if (secParts.length > 1) {
    const msStr = secParts[1];
    if (msStr.length === 2) {
      ms = parseInt(msStr, 10) * 10; // centiseconds to milliseconds
    } else {
      ms = parseInt(msStr.padEnd(3, "0").substring(0, 3), 10);
    }
  }
  
  return minutes * 60 + seconds + ms / 1000;
}

export function parseListeningMarkdown(markdownText: string): ListeningLesson {
  const lines = markdownText.split(/\r?\n/);
  
  // Initialize output
  const lesson: ListeningLesson = {
    id: "unknown",
    title: "Untitled Lesson",
    vocabularyList: [],
    transcript: [],
    quizzes: []
  };

  const transcript = lesson.transcript!;
  const vocabularyList = lesson.vocabularyList!;
  const quizzes = lesson.quizzes!;

  let currentSection = "";
  const frontmatterLines: string[] = [];
  let isFrontmatter = false;
  
  let currentSentence: Partial<TranscriptSentence> | null = null;
  let currentQuiz: Partial<ListeningQuiz> | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // 1. Detect Frontmatter
    if (i === 0 && line === "---") {
      isFrontmatter = true;
      continue;
    }
    if (isFrontmatter) {
      if (line === "---") {
        isFrontmatter = false;
        // Parse frontmatter
        frontmatterLines.forEach(fmLine => {
          const colonIdx = fmLine.indexOf(":");
          if (colonIdx === -1) return;
          const key = fmLine.substring(0, colonIdx).trim().toLowerCase();
          let val = fmLine.substring(colonIdx + 1).trim();
          // Strip quotes if present
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.substring(1, val.length - 1);
          }

          if (key === "id") lesson.id = val;
          else if (key === "title") lesson.title = val;
          else if (key === "audio_url" || key === "audiourl") lesson.audioUrl = val;
          else if (key === "image_url" || key === "imageurl") lesson.imageUrl = val;
          else if (key === "accent") lesson.accent = val;
          else if (key === "voice") lesson.voice = val;
          else if (key === "emotion") lesson.emotion = val;
          else if (key === "level") lesson.level = val;
          else if (key === "duration") lesson.duration = val;
          else if (key === "category") lesson.category = val;
          else if (key === "tags") {
            try {
              // Try to parse array like ["tag1", "tag2"] or split by comma
              if (val.startsWith("[") && val.endsWith("]")) {
                lesson.tags = JSON.parse(val.replace(/'/g, '"'));
              } else {
                lesson.tags = val.split(",").map(t => t.trim()).filter(Boolean);
              }
            } catch {
              lesson.tags = val.split(",").map(t => t.trim()).filter(Boolean);
            }
          }
        });
        continue;
      }
      frontmatterLines.push(lines[i]);
      continue;
    }

    // 2. Detect Sections
    if (line.startsWith("#")) {
      const secName = line.replace(/^#+\s*/, "").toUpperCase();
      if (secName.includes("VOCABULARY")) {
        currentSection = "VOCABULARY";
      } else if (secName.includes("TRANSCRIPT")) {
        currentSection = "TRANSCRIPT";
        // finalize any trailing sentence
        if (currentSentence) {
          transcript.push(currentSentence as TranscriptSentence);
          currentSentence = null;
        }
      } else if (secName.includes("QUIZ")) {
        currentSection = "QUIZ";
        // finalize any trailing sentence
        if (currentSentence) {
          transcript.push(currentSentence as TranscriptSentence);
          currentSentence = null;
        }
      }
      continue;
    }

    if (!currentSection) continue;

    // 3. Parse Vocabulary
    if (currentSection === "VOCABULARY") {
      if (line.startsWith("-")) {
        // Regex fits: - relocate /ˌriː.loʊˈkeɪt/ (v): chuyển chỗ, di dời. E.g., The staff...
        const vocReg = /^-\s*(.*?)(?:\s+\/([^/]+)\/)?(?:\s+\(([^)]+)\))?\s*:\s*(.*?)(?:\s*E\.g\.,?\s*(.*))?$/;
        const match = line.match(vocReg);
        if (match) {
          vocabularyList.push({
            word: match[1].trim(),
            ipa: match[2]?.trim(),
            pos: match[3]?.trim(),
            vietnamese: match[4]?.trim().replace(/\.$/, ""), // strip trailing period
            example: match[5]?.trim()
          });
        }
      }
    }

    // 4. Parse Transcript
    else if (currentSection === "TRANSCRIPT") {
      // Look for line starting with timestamp, e.g. [00:02.50]
      const tsMatch = line.match(/^\[(\d{2}:\d{2}(?:\.\d{2,3})?)\]\s*(.*)$/);
      if (tsMatch) {
        // Finalize previous sentence
        if (currentSentence) {
          transcript.push(currentSentence as TranscriptSentence);
        }

        const timestampStr = tsMatch[1];
        let text = tsMatch[2].trim();
        let speaker: string | undefined;
        const speakerMatch = text.match(/^\[\[([^\]]+)\]\]\s*(.*)$/);
        if (speakerMatch) {
          speaker = speakerMatch[1].trim();
          text = speakerMatch[2].trim();
        }
        const startTime = parseTimestampToSeconds(timestampStr);

        // Check for aligned words at the end, e.g., {Attention:0, all:400}
        const words: WordAlignment[] = [];
        const wordsMatch = text.match(/^(.*?)\s*\{(.*?)\}\s*$/);
        if (wordsMatch) {
          text = wordsMatch[1].trim();
          const alignmentsStr = wordsMatch[2];
          alignmentsStr.split(",").forEach(part => {
            const pair = part.split(":");
            if (pair.length === 2) {
              words.push({
                word: pair[0].trim(),
                offset: parseInt(pair[1].trim(), 10)
              });
            }
          });
        }

        currentSentence = {
          sentenceId: `s_${transcript.length + 1}`,
          startTime,
          endTime: startTime + 4, // placeholder, will adjust below
          text,
          vietnamese: "",
          speaker,
          words: words.length > 0 ? words : undefined
        };
      } else if (line.startsWith("::")) {
        if (currentSentence) {
          const ipaMatch = line.match(/^::\s*IPA\s*:\s*(.*)$/i);
          if (ipaMatch) {
            const rawIpa = ipaMatch[1].trim();
            if (rawIpa) {
              const withLeading = rawIpa.startsWith("/") ? rawIpa : `/${rawIpa}`;
              currentSentence.ipa = withLeading.endsWith("/")
                ? withLeading
                : `${withLeading}/`;
            }
          } else {
            const transClean = line
              .replace(/^::\s*(?:Việt|viet|vi|vn|Vietnamese|tiếng việt)?\s*:\s*/i, "")
              .replace(/^::\s*/, "")
              .trim();
            currentSentence.vietnamese = transClean;
          }
        }
      }
    }

    // 5. Parse Quiz
    else if (currentSection === "QUIZ") {
      // Question: Q1: What is ...
      const qMatch = line.match(/^Q\d+:\s*(.*)$/);
      if (qMatch) {
        // Finalize previous quiz
        if (currentQuiz) {
          quizzes.push(currentQuiz as ListeningQuiz);
        }
        currentQuiz = {
          id: `q_${quizzes.length + 1}`,
          question: qMatch[1].trim(),
          options: [],
          correctIndex: 0
        };
      } 
      // Options: * [ ] option or * [x] option
      else if (line.startsWith("*") && currentQuiz) {
        const optMatch = line.match(/^\*\s*\[\s*([\sxX])\s*\]\s*(.*)$/);
        if (optMatch) {
          const isCorrect = optMatch[1].trim().toLowerCase() === "x";
          const optionText = optMatch[2].trim();
          currentQuiz.options!.push(optionText);
          if (isCorrect) {
            currentQuiz.correctIndex = currentQuiz.options!.length - 1;
          }
        }
      }
      // Explanation: -- Explanation: text
      else if (line.startsWith("--") && currentQuiz) {
        const expMatch = line.match(/^--\s*(?:Explanation|Explain|Giải thích):\s*(.*)$/i);
        if (expMatch) {
          currentQuiz.explanation = expMatch[1].trim();
        }
      }
    }
  }

  // Push final items
  if (currentSentence) {
    transcript.push(currentSentence as TranscriptSentence);
  }
  if (currentQuiz) {
    quizzes.push(currentQuiz as ListeningQuiz);
  }

  // Post-process sentence end times, duration, translations, and word timings
  for (let idx = 0; idx < transcript.length; idx++) {
    const currentSent = transcript[idx];
    if (idx < transcript.length - 1) {
      currentSent.endTime = transcript[idx + 1].startTime;
    } else {
      const wordCount = currentSent.text.split(/\s+/).length;
      currentSent.endTime = currentSent.startTime + Math.max(2.5, wordCount * 0.35 + 1.2);
    }
    currentSent.duration = Number((currentSent.endTime - currentSent.startTime).toFixed(2));
    if (!currentSent.translation) {
      currentSent.translation = currentSent.vietnamese;
    }
    if (!currentSent.wordTimings || currentSent.wordTimings.length === 0) {
      if (currentSent.words && currentSent.words.length > 0) {
        currentSent.wordTimings = currentSent.words.map((w, wIdx) => {
          const nextOffset = (wIdx < currentSent.words!.length - 1)
            ? currentSent.words![wIdx + 1].offset
            : Math.round((currentSent.duration || 3) * 1000);
          return {
            word: w.word,
            start: w.offset,
            end: Math.max(w.offset + 100, nextOffset)
          };
        });
      } else {
        const wordsList = currentSent.text.trim().split(/\s+/).filter(Boolean);
        const totalMs = Math.round((currentSent.duration || 3) * 1000);
        const msPerWord = wordsList.length > 0 ? Math.floor(totalMs / wordsList.length) : 300;
        currentSent.wordTimings = wordsList.map((w, wIdx) => ({
          word: w,
          start: wIdx * msPerWord,
          end: wIdx === wordsList.length - 1 ? totalMs : (wIdx + 1) * msPerWord
        }));
      }
    }
  }

  if (lesson.vocabularyList) {
    lesson.vocabularyList.forEach(v => {
      if (!v.meaning) v.meaning = v.vietnamese;
      if (v.ipa && !v.ipa.startsWith("/")) v.ipa = `/${v.ipa}`;
      if (v.ipa && !v.ipa.endsWith("/")) v.ipa = `${v.ipa}/`;
    });
  }

  lesson.vocabList = lesson.vocabularyList;
  lesson.vocabulary = lesson.vocabularyList;
  lesson.quizList = lesson.quizzes;

  return lesson;
}
