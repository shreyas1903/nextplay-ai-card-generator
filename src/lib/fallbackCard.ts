import type { CardData, LiveGameState } from './types'

export function buildFallbackCard(gs: LiveGameState): CardData {
  switch (gs.event) {
    case 'offside':
      return {
        explanation:
          "A player is offside if they're closer to the opponent’s goal line than both the ball and the second-last defender when the pass is played. Here, Arsenal stepped up together, so the attacker was ahead of the line at the key moment.",
        insight:
          "An offside trap works best when the back line moves as one and the press forces a rushed pass.",
        question: `After an offside in the ${gs.minute}' at ${gs.homeScore}–${gs.awayScore}, what is ${gs.awayTeam} most likely to do next?`,
        options: [
          'A) Slow build-up to reset shape',
          'B) Keep playing direct balls in behind immediately',
          'C) Take a quick free kick centrally',
        ],
        correctIndex: 0,
        pointValue: 10,
        explanation_post:
          `Teams often slow the tempo after repeated offsides to time runs better and reorganize. At ${gs.homeScore}–${gs.awayScore} this late, forcing another rushed ball is more likely to waste possession.`,
      }
    case 'corner':
      return {
        explanation:
          'A corner kick is awarded when the defending team last touches the ball before it crosses their goal line, without a goal being scored. The restart is taken from the corner arc on the side it went out.',
        insight: 'Corners are a set-piece chance where teams often run rehearsed blocking and near-post runs.',
        question: `What is a common attacking choice on a corner when the score is ${gs.homeScore}–${gs.awayScore}?`,
        options: ['A) Short corner to change the angle', 'B) Drop ball to the goalkeeper', 'C) Indirect free kick from halfway'],
        correctIndex: 0,
        pointValue: 10,
        explanation_post:
          'Short corners can pull defenders out and create a better crossing lane. It’s especially common when the defense is winning most aerial duels.',
      }
    case 'foul':
      return {
        explanation:
          'A foul is called when a player commits an unfair challenge like tripping, pushing, or a late tackle. The non-offending team restarts with a free kick from the spot of the foul.',
        insight: 'Teams often use quick free kicks to exploit opponents who are still arguing or resetting.',
        question: `Right after this foul, what might ${gs.homeTeam} try to do to gain an advantage?`,
        options: ['A) Take a quick restart', 'B) Ask for a timeout', 'C) Start a penalty shootout'],
        correctIndex: 0,
        pointValue: 10,
        explanation_post:
          'A quick restart can catch the defense out of shape. If the referee allows it and the ball is set, it’s a real tempo edge.',
      }
    case 'var':
      return {
        explanation:
          'VAR is a video review used to correct clear and obvious errors on key incidents like goals, penalties, red cards, and mistaken identity. Play may pause while the referee checks the footage.',
        insight: 'While VAR runs, teams often use the stoppage to reorganize and talk through the next phase.',
        question: `If VAR is checking a possible handball, what is a possible outcome?`,
        options: ['A) No change — play resumes', 'B) Automatic goal is awarded', 'C) The match ends immediately'],
        correctIndex: 0,
        pointValue: 10,
        explanation_post:
          'Many VAR checks end with “no clear error,” so the on-field call stands. Only when the video shows a clear mistake does the referee change the decision.',
      }
    case 'goal':
    default:
      return {
        explanation:
          'A goal is scored when the whole ball crosses the whole goal line between the posts and under the crossbar, within the rules. After a goal, play restarts with a kickoff by the team that conceded.',
        insight: 'Right after scoring, teams often press aggressively for 10–20 seconds to win the ball back quickly.',
        question: `After conceding at ${gs.homeScore}–${gs.awayScore}, what will the team kicking off often do first?`,
        options: ['A) Play a safe pass to keep possession', 'B) Take a throw-in', 'C) Restart with a corner kick'],
        correctIndex: 0,
        pointValue: 10,
        explanation_post:
          'A common pattern is a controlled kickoff to settle and avoid an immediate turnover. Especially in tight games, teams prioritize stability right after a goal.',
      }
  }
}

