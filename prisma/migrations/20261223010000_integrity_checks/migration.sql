ALTER TABLE "User" ADD CONSTRAINT "User_email_lowercase_check" CHECK ("email" = lower("email"));
ALTER TABLE "LearnerProfile" ADD CONSTRAINT "LearnerProfile_minutes_check" CHECK ("dailyMinutesGoal" BETWEEN 5 AND 240);
ALTER TABLE "PlacementAttempt" ADD CONSTRAINT "PlacementAttempt_score_check" CHECK ("score" >= 0 AND "score" <= "totalQuestions");
