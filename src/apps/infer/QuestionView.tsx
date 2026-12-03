/**
 * A question of the finder (`docs/specs/apps/infer/screen.md`, sections 1
 * and 5): its heading, which takes the keyboard's place after an answer,
 * its hint, and its answers as buttons, the pictures first, then the
 * answers of words, then "I can't tell". Buttons and not radio buttons:
 * in a group of radio buttons the arrow keys also choose, so a keyboard
 * user would answer with each answer the arrow passed (WCAG 2.2, 3.2.1).
 */
import type { ReactElement, Ref } from "react";
import type {
  Answer,
  NextQuestion,
  Picture,
  QuestionId,
} from "../../core/inference.ts";
import { phenotype } from "../../core/phenotype.ts";
import { reactionNorm } from "../../core/reactionNorm.ts";
import { planCat } from "../../render/planCat.ts";
import { catPalette } from "../../ui/cat/catPalette.ts";
import { describeCat } from "../../ui/cat/describeCat.ts";
import { LazyCat } from "../../ui/cat/LazyCat.tsx";
import { classOf } from "../../ui/classOf.ts";
import { joinMessages, type Message } from "../../ui/text/formatMessage.tsx";
import { Button } from "../../ui/widgets/Button.tsx";
import { PictureButton } from "../../ui/widgets/PictureButton.tsx";
import { classes } from "./classes.ts";
import styles from "./InferApp.module.css";
import { headingKey, type InferKey, type InferWords } from "./inferWords.tsx";
import { answerWords, hasPoints, orangeOf } from "./unitWords.tsx";

/** What a question is drawn with. */
export interface QuestionViewProps {
  /** The question and the answers it offers. */
  readonly next: NextQuestion;
  /** The answers kept, which choose the hints and the words of a colour. */
  readonly answers: readonly Answer[];
  /** The answer kept to this question, when it is being changed. */
  readonly current: Answer | null;
  /** Whether the answers cannot be pressed yet, the tables being made. */
  readonly preparing: boolean;
  /** The id of the words that say why, while preparing. */
  readonly preparingId: string;
  readonly onAnswer: (answer: Answer) => void;
  /** Going back to the next question without changing, when changing. */
  readonly onKeep: (() => void) | null;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly words: InferWords;
}

/**
 * The hints of a question, in order (screen spec, section 4): the colour's
 * and the tabby's depend on the orange and the points answered, the
 * pattern's on a tortoiseshell of one colour.
 */
function hintKeys(q: QuestionId, answers: readonly Answer[]): InferKey[] {
  const orange = orangeOf(answers);
  const points = hasPoints(answers);
  const byCoat = (prefix: "colour" | "tabby", plain: InferKey): InferKey[] => {
    const keys: InferKey[] = [];
    if (prefix === "colour" && orange === "full") {
      keys.push("infer.q.colour.hint.full");
    }
    if (orange === "patches") keys.push(`infer.q.${prefix}.hint.patches`);
    if (points) keys.push(`infer.q.${prefix}.hint.points`);
    return keys.length === 0 ? [plain] : keys;
  };
  switch (q) {
    case "colour":
      return byCoat("colour", "infer.q.colour.hint");
    case "tabby":
      return byCoat("tabby", "infer.q.tabby.hint");
    case "pattern": {
      const solid = answers.some(
        (a) => a.question === "tabby" && a.answer === "oneColour",
      );
      return orange === "patches" && solid
        ? ["infer.q.pattern.hint.orangePatches"]
        : [];
    }
    case "hair":
      return [];
    case "white":
    case "eyes":
    case "sex":
    case "orange":
    case "points":
    case "roots":
    case "whiteSpotting":
      return [`infer.q.${q}.hint`];
  }
}

/** A picture's cat, made from its genotype and seed. */
function PictureCat({
  picture,
  name,
  words,
}: {
  readonly picture: Picture;
  readonly name: string;
  readonly words: InferWords;
}): ReactElement {
  const cat = phenotype(reactionNorm(picture.genotype), { seed: picture.seed });
  return (
    // The picture is hidden from screen readers: the button's name says
    // the answer, which never rests on the picture (screen spec, section 5).
    <div aria-hidden="true" className={classOf(styles, "pictureCat")}>
      <LazyCat
        plan={() => planCat(cat, catPalette())}
        name={name}
        description={describeCat(cat, words.language)}
      />
    </div>
  );
}

/** The sign of a sex after its word, hidden from screen readers, which read the word. */
function withSign(
  answer: Answer,
  words: InferWords,
  message: Message,
): Message {
  if (answer.question !== "sex" || answer.answer === "cannotTell") {
    return message;
  }
  const sign = words.say(
    answer.answer === "female" ? "infer.symbol.female" : "infer.symbol.male",
  );
  return {
    node: (
      <>
        {message.node} <span aria-hidden="true">{sign.node}</span>
      </>
    ),
    text: message.text,
  };
}

/** A question with its answers. */
export function QuestionView({
  next,
  answers,
  current,
  preparing,
  preparingId,
  onAnswer,
  onKeep,
  headingRef,
  words,
}: QuestionViewProps): ReactElement {
  const q = next.question;
  // The answers before this question choose its hints: when an earlier
  // question is changed, the later answers do not.
  const index = answers.findIndex((a) => a.question === q);
  const before = index < 0 ? answers : answers.slice(0, index);
  const answerOf = (value: string): Answer =>
    // An answer offered by the question belongs to it.
    ({ question: q, answer: value }) as Answer;
  const chosen = words.say("infer.answers.current");
  const isCurrent = (value: string): boolean => current?.answer === value;
  const withCurrent = (message: Message, value: string): Message =>
    isCurrent(value) ? joinMessages([message, chosen], ". ") : message;
  const pictured = new Set<string>(next.pictures.map((p) => p.answer));
  const wordAnswers: string[] = [
    ...next.offered.filter((a: string) => !pictured.has(a)),
    "cannotTell",
  ];
  return (
    <section
      className={classOf(styles, "question")}
      aria-labelledby={`question-${q}`}
    >
      <h2 id={`question-${q}`} ref={headingRef} tabIndex={-1}>
        {words.say(headingKey(q)).node}
      </h2>
      {hintKeys(q, before).map((key) => (
        <p key={key} className={classOf(styles, "hint")}>
          {words.say(key).node}
        </p>
      ))}
      {preparing && (
        <p id={preparingId} className={classOf(styles, "preparing")}>
          {words.say("infer.preparing").node}
        </p>
      )}
      {next.pictures.length > 0 && (
        <ul className={classes("pictures")}>
          {next.pictures.map((picture: Picture) => {
            const answer = answerOf(picture.answer);
            const label = answerWords(answer, before, words);
            return (
              <li
                key={`${picture.answer}-${JSON.stringify(picture.genotype)}-${String(picture.seed)}`}
              >
                <PictureButton
                  name={withCurrent(label, picture.answer)}
                  onPress={() => {
                    onAnswer(answer);
                  }}
                  inactive={preparing}
                  {...(preparing ? { describedBy: preparingId } : {})}
                >
                  <span
                    className={
                      isCurrent(picture.answer)
                        ? classes("card", "current")
                        : classes("card")
                    }
                  >
                    <PictureCat
                      picture={picture}
                      name={label.text}
                      words={words}
                    />
                    <span className={classOf(styles, "cardWords")}>
                      {label.node}
                    </span>
                    {isCurrent(picture.answer) && (
                      <span className={classOf(styles, "currentWords")}>
                        {chosen.node}
                      </span>
                    )}
                  </span>
                </PictureButton>
              </li>
            );
          })}
        </ul>
      )}
      <ul className={classOf(styles, "wordAnswers")}>
        {wordAnswers.map((value) => {
          const answer = answerOf(value);
          const label = withSign(
            answer,
            words,
            answerWords(answer, before, words),
          );
          return (
            <li key={value}>
              <Button
                label={withCurrent(label, value)}
                onPress={() => {
                  onAnswer(answer);
                }}
                inactive={preparing}
                {...(preparing ? { describedBy: preparingId } : {})}
              />
            </li>
          );
        })}
      </ul>
      {onKeep !== null && (
        <p>
          <Button label={words.say("infer.answers.keep")} onPress={onKeep} />
        </p>
      )}
    </section>
  );
}
