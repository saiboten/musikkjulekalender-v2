import React from "react";
import { isBefore } from "date-fns";
import Layout from "../components/Layout";
import Day from "../components/Day";
import { prisma } from "../lib/prisma";
import { getSession } from "../lib/auth";
import { getSolvedAnswers } from "../lib/answers";
import { Grid, GridItem } from "../components/Grid";
import { Footer } from "../components/Footer";
import { TopScores } from "../components/TopScores";
import { UserStats } from "../components/UserStats";
import { BestDaily } from "../components/BestDaily";
import { Spacer } from "../components/lib/Spacer";
import { getToday } from "../utils/dates";
import { LoggedOut } from "../components/LoggedOut";
import { MainHeading } from "../components/MainHeading";
import { P } from "../components/lib/Paragraph";
import { FrontPageBox } from "../components/FrontPageBox";
import { Heading } from "../components/ui";
import { TodayLink, type TodayStatus } from "../components/TodayLink";
import { type AnswerKind, dayTargets, targetKey } from "../utils/matchGuess";

export default async function FrontPage() {
  const session = await getSession();

  if (!session?.user) {
    return <LoggedOut />;
  }

  const today = getToday();

  const todayDay = await prisma.day.findFirst({
    where: {
      date: today,
    },
  });

  const texts = await prisma.texts.findFirst();

  const days = await prisma.day.findMany({
    orderBy: {
      date: "asc",
    },
    include: {
      answers: {
        where: {
          userId: session.id ?? -1,
        },
      },
    },
  });

  const todayAnswers = await getSolvedAnswers(todayDay?.id);

  // Today's day, once it has opened, with how far the player has come on it.
  const todayWithAnswers =
    todayDay && todayDay.date <= new Date()
      ? days.find((day) => day.id === todayDay.id)
      : undefined;
  const todayLink = todayWithAnswers
    ? {
        id: todayWithAnswers.id,
        date: todayWithAnswers.date.toISOString(),
        status: playerStatus(todayWithAnswers),
        points: todayWithAnswers.answers.reduce((sum, a) => sum + a.points, 0),
      }
    : undefined;

  const userScores = days
    .filter((day) => isBefore(day.date, new Date()))
    .map((el) => ({
      day: el.date.toISOString(),
      score: el.answers.reduce((sum, next) => sum + next.points, 0),
    }));

  const users = await prisma.user.findMany({
    include: {
      answer: true,
    },
  });

  const scores = users
    .map((user) => ({
      name: user.nickname ?? user.email?.split("@")[0] ?? "ukjent",
      score: user.answer.reduce((sum, next) => sum + next.points, 0),
      id: user.id,
    }))
    .sort((el1, el2) => (el1.score > el2.score ? -1 : 1));

  return (
    <Layout>
      <div>
        <MainHeading />
        {todayLink ? (
          <div className="mb-4">
            <TodayLink {...todayLink} />
          </div>
        ) : null}
        {texts?.frontpageMessage ? (
          <FrontPageBox>
            <Heading>{texts.frontpageHeading}</Heading>
            <P>{texts.frontpageMessage}</P>
          </FrontPageBox>
        ) : null}

        <Spacer />
        <main>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))] gap-4">
            <BestDaily frontPage todayAnswers={todayAnswers} />
            <UserStats userScores={userScores} />
            <TopScores scores={scores} />
          </div>
          <Spacer />
          <Grid>
            {days.map((day) => (
              <GridItem key={day.id}>
                <Day
                  day={{ id: day.id, date: day.date.toISOString() }}
                  today={today}
                />
              </GridItem>
            ))}
          </Grid>
        </main>
      </div>
      <Footer />
    </Layout>
  );
}

/** How far the player has come on a day, from the answers they have found. */
function playerStatus(
  day: Parameters<typeof dayTargets>[0] & {
    answers: { part: number; kind: string }[];
  }
): TodayStatus {
  const found = day.answers.map((a) =>
    targetKey({ part: a.part, kind: a.kind as AnswerKind })
  );
  if (found.length === 0) return "unsolved";
  return dayTargets(day).every((t) => found.includes(targetKey(t)))
    ? "solved"
    : "partial";
}
