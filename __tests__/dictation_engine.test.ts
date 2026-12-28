import { describe, it, expect } from 'vitest';
import {
  calculateLevenshteinDistance,
  checkNearMissTypo,
  checkEquivalenceMatch,
  checkMultiWordEquivalenceMatch,
} from '@/features/listening/utils/dictationEngine';
import { tokenizeSentence } from '@/features/listening/components/DictationWorkspace';
import { cleanSpeechText } from '@/shared/utils/ttsEngine';
import { parseListeningMarkdown } from '@/features/listening/utils/listeningParser';
import { sanitizeAudioUrlForClient } from '@/features/listening/data/audioCatalogTaxonomy';

describe('Dictation Engine 2.0 Unit Tests', () => {
  it('correctly calculates Levenshtein distances', () => {
    expect(calculateLevenshteinDistance('hello', 'hello')).toBe(0);
    expect(calculateLevenshteinDistance('unforseen', 'unforeseen')).toBe(1);
    expect(calculateLevenshteinDistance('kitten', 'sitting')).toBe(3);
  });

  it('detects near-miss typos on long words', () => {
    const res1 = checkNearMissTypo('unforseen', 'unforeseen');
    expect(res1.isNearMiss).toBe(true);
    expect(res1.hint).toContain('unforeseen');

    const res2 = checkNearMissTypo('cat', 'dog');
    expect(res2.isNearMiss).toBe(false);
  });

  it('normalizes contractions, UK/US spelling, 2-digit numbers, and equivalents properly', () => {
    expect(checkEquivalenceMatch("don't", 'do')).toBe(true);
    expect(checkEquivalenceMatch("can't", 'not')).toBe(true);
    expect(checkEquivalenceMatch('5', 'five')).toBe(true);
    expect(checkEquivalenceMatch('&', 'and')).toBe(true);
    expect(checkEquivalenceMatch('35', 'thirty-five')).toBe(true);
    expect(checkEquivalenceMatch('neighbour', 'neighbor')).toBe(true);
    expect(checkEquivalenceMatch('cancelled', 'canceled')).toBe(true);
    expect(checkEquivalenceMatch('organisation', 'organization')).toBe(false); // ensure exact pairs only
    expect(checkEquivalenceMatch('organise', 'organize')).toBe(true);

    // Multi-word expansions <-> contractions / hyphens / numbers
    expect(checkMultiWordEquivalenceMatch('should have', "should've")).toBe(true);
    expect(checkMultiWordEquivalenceMatch('high speed', 'high-speed')).toBe(true);
    expect(checkMultiWordEquivalenceMatch('thirty five', '35')).toBe(true);

    // Never false-positive ambiguous short words like "well" or "ill" against contractions
    expect(checkEquivalenceMatch('well', "we'll")).toBe(false);
    expect(checkEquivalenceMatch('ill', "i'll")).toBe(false);
  });

  it('splits glued em-dashes and en-dashes in tokenizeSentence without fusing words', () => {
    const tokens = tokenizeSentence('I kept thinking—after dinner—about it.', []);
    const cleanWords = tokens.map((t) => t.clean);
    expect(cleanWords).toEqual(['I', 'kept', 'thinking', 'after', 'dinner', 'about', 'it']);
  });

  it('preserves meaningful symbols in cleanSpeechText while separating glued punctuation', () => {
    expect(cleanSpeechText('We pay $100 — 20% off at 10:30!')).toBe('We pay $100, 20% off at 10:30!');
    expect(cleanSpeechText('thinking—after dinner')).toBe('thinking after dinner');
    expect(cleanSpeechText('CI/CD pipeline & high-speed')).toBe('CI CD pipeline & high-speed');
  });

  it('parses accent, voice, emotion, and image_url frontmatter metadata', () => {
    const parsed = parseListeningMarkdown(`---
id: test_p0
title: "Accent Parse Test"
accent: "en-GB"
voice: "Daniel"
emotion: "warm"
image_url: "/images/audio/test_p0.png"
audio_url: "tts://en-GB"
level: "Easy"
---

# TRANSCRIPT
[00:00.00] Good morning!
:: Việt: Chào buổi sáng!
:: IPA: /ɡʊd ˈmɔːnɪŋ!/
`);
    expect(parsed.accent).toBe('en-GB');
    expect(parsed.voice).toBe('Daniel');
    expect(parsed.emotion).toBe('warm');
    expect(parsed.imageUrl).toBe('/images/audio/test_p0.png');
    expect(parsed.audioUrl).toBe('tts://en-GB');
  });

  it('sanitizes SoundHelix and Google Actions ambience URLs to accent-aware tts:// URIs', () => {
    expect(sanitizeAudioUrlForClient('https://actions.google.com/sounds/v1/ambiences/coffee_shop.ogg', 'en-GB')).toBe('tts://en-GB');
    expect(sanitizeAudioUrlForClient('https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', 'en-AU')).toBe('tts://en-AU');
    expect(sanitizeAudioUrlForClient('https://www.youtube.com/watch?v=abc123', 'en-US')).toBe('https://www.youtube.com/watch?v=abc123');
  });
});
