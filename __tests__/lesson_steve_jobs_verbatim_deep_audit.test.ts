import { describe, it, expect } from "vitest";
import {
  LESSON_STEVE_JOBS,
  QUIZ_STEVE_JOBS,
} from "../features/listening/data/lessons/lesson_steve_jobs";

describe("Steve Jobs: Stanford Commencement Address (0678a126-f94d-4930-81ce-ebe1e6731e7e) - Verbatim Deep Audit Suite", () => {
  const getSpeechSegments = () => {
    const all = LESSON_STEVE_JOBS.segments;
    const base = all.findIndex((s) => s.text.startsWith("Thank you. I am honored to be with you today"));
    return all.slice(base);
  };

  it("Audit 1: Opening Address, College Graduation & Three Stories (Segments 1-3)", () => {
    const segments = getSpeechSegments();
    expect(segments[0].text).toBe(
      "Thank you. I am honored to be with you today at your commencement from one of the finest universities in the world."
    );
    expect(segments[0].properNouns).toContain("Stanford");
    expect(segments[0].keywords).toContain("commencement");

    expect(segments[1].text).toBe(
      "Truth be told, I never graduated from college, and this is the closest I've ever gotten to a college graduation."
    );
    expect(segments[1].keywords).toContain("truth be told");
    expect(segments[1].keywords).toContain("college graduation");

    expect(segments[2].text).toBe(
      "Today I want to tell you three stories from my life. That's it. No big deal. Just three stories."
    );
    expect(segments[2].keywords).toContain("three stories");
    expect(segments[2].keywords).toContain("no big deal");
  });

  it("Audit 2: First Story: Connecting the Dots & Dropping Out of Reed College (Segments 4-6)", () => {
    const segments = getSpeechSegments();
    expect(segments[3].text).toBe("The first story is about connecting the dots.");
    expect(segments[3].keywords).toContain("connecting the dots");

    expect(segments[4].text).toBe(
      "I dropped out of Reed College after the first 6 months, but then stayed around as a drop-in for another 18 months or so before I really quit."
    );
    expect(segments[4].properNouns).toContain("Reed College");
    expect(segments[4].keywords).toContain("dropped out");
    expect(segments[4].keywords).toContain("drop-in");

    expect(segments[5].text).toBe("So why did I drop out? It started before I was born.");
    expect(segments[5].keywords).toContain("drop out");
  });

  it("Audit 3: The Adoption Saga: Biological Mother, Lawyer & Working-class Parents (Segments 7-12)", () => {
    const segments = getSpeechSegments();
    expect(segments[6].text).toBe(
      "My biological mother was a young, unwed graduate student, and she decided to put me up for adoption."
    );
    expect(segments[6].keywords).toContain("biological mother");
    expect(segments[6].keywords).toContain("adoption");

    expect(segments[7].text).toBe(
      "She felt very strongly that I should be adopted by college graduates, so everything was all set for me to be adopted at birth by a lawyer and his wife."
    );
    expect(segments[7].keywords).toContain("college graduates");
    expect(segments[7].keywords).toContain("lawyer and his wife");

    expect(segments[8].text).toBe(
      "Except that when I popped out, they decided at the last minute that they really wanted a girl."
    );
    expect(segments[8].keywords).toContain("popped out");
    expect(segments[8].keywords).toContain("last minute");

    expect(segments[9].text).toBe(
      "So my parents, who were on a waiting list, got a call in the middle of the night asking: 'We have an unexpected baby boy; do you want him?'"
    );
    expect(segments[9].keywords).toContain("waiting list");
    expect(segments[9].keywords).toContain("unexpected baby boy");

    expect(segments[10].text).toBe(
      "They said: 'Of course.' My biological mother later found out that my mother had never graduated from college and that my father had never graduated from high school."
    );
    expect(segments[10].keywords).toContain("never graduated");
    expect(segments[10].keywords).toContain("high school");

    expect(segments[11].text).toBe(
      "She refused to sign the final adoption papers. She only relented a few months later when my parents promised that I would go to college."
    );
    expect(segments[11].keywords).toContain("refused to sign");
    expect(segments[11].keywords).toContain("relented");
    expect(segments[11].keywords).toContain("go to college");
  });

  it("Audit 4: Choosing Expensive College, Dropping Out & The Best Decision Ever (Segments 13-18)", () => {
    const segments = getSpeechSegments();
    expect(segments[12].text).toBe("This was the start in my life.");
    expect(segments[12].keywords).toContain("start in my life");

    expect(segments[13].text).toBe(
      "And 17 years later I did go to college, but I naively chose a college that was almost as expensive as Stanford, and all of my working-class parents' savings were being spent on my college tuition."
    );
    expect(segments[13].properNouns).toContain("Stanford");
    expect(segments[13].keywords).toContain("naively");
    expect(segments[13].keywords).toContain("working-class");
    expect(segments[13].keywords).toContain("college tuition");

    expect(segments[14].text).toBe(
      "After six months, I couldn't see the value in it. I had no idea what I wanted to do with my life, and no idea how college was going to help me figure it out."
    );
    expect(segments[14].keywords).toContain("see the value");
    expect(segments[14].keywords).toContain("figure it out");

    expect(segments[15].text).toBe(
      "And here I was, spending all of the money my parents had saved their entire life."
    );
    expect(segments[15].keywords).toContain("spending all of the money");

    expect(segments[16].text).toBe(
      "So I decided to drop out and trust that it would all work out OK."
    );
    expect(segments[16].keywords).toContain("decided to drop out");
    expect(segments[16].keywords).toContain("work out OK");

    expect(segments[17].text).toBe(
      "It was pretty scary at the time, but looking back it was one of the best decisions I ever made."
    );
    expect(segments[17].keywords).toContain("pretty scary");
    expect(segments[17].keywords).toContain("looking back");
    expect(segments[17].keywords).toContain("best decisions");
  });
});
