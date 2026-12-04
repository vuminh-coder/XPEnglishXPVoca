import { NextResponse } from 'next/server';
import { prisma, handlePrismaError } from '@/infrastructure/database/prisma';
import { getBasicVocabularyById, BASIC_VOCABULARIES } from '@/features/vocabulary/data/basicVocabularies';
import { getAdvancedVocabularyById, ADVANCED_VOCABULARIES } from '@/features/vocabulary/data/advancedVocabularies';

function findStaticVocabulary(idOrWord: string) {
  const exact = getBasicVocabularyById(idOrWord) || getAdvancedVocabularyById(idOrWord);
  if (exact) return exact;
  const lower = idOrWord.trim().toLowerCase();
  return (
    BASIC_VOCABULARIES.find((v) => v.word.toLowerCase() === lower) ||
    ADVANCED_VOCABULARIES.find((v) => v.word.toLowerCase() === lower) ||
    null
  );
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const vocab = await prisma.vocabulary.findUnique({
      where: { id },
    });

    if (vocab) {
      return NextResponse.json({ success: true, data: vocab });
    }

    const staticVocab = findStaticVocabulary(id);
    if (staticVocab) {
      return NextResponse.json({ success: true, data: staticVocab, source: "file_store" });
    }

    return NextResponse.json({ error: "Không tìm thấy từ vựng" }, { status: 404 });
  } catch (error: unknown) {
    const staticVocab = findStaticVocabulary(id);
    if (staticVocab) {
      return NextResponse.json({ success: true, data: staticVocab, source: "fallback" });
    }
    const { error: errorMsg, status } = handlePrismaError(error);
    return NextResponse.json({ error: errorMsg }, { status });
  }
}