import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Play, Pause, RotateCcw } from "lucide-react";

interface Ball {
  runs: number;
  extras?: 'wide' | 'no-ball' | 'bye' | 'leg-bye';
  wicket?: boolean;
  batsman?: string;
}

interface Over {
  balls: Ball[];
  bowler: string;
  runs: number;
  wickets: number;
}

interface Innings {
  team: string;
  overs: Over[];
  totalRuns: number;
  wickets: number;
  currentBatsmen: string[];
  currentBowler: string;
}

interface ScorecardProps {
  match: any;
  onBackToMatch: () => void;
}

export const Scorecard = ({ match, onBackToMatch }: ScorecardProps) => {
  const [currentInnings, setCurrentInnings] = useState(1);
  const [innings1, setInnings1] = useState<Innings>({
    team: match.tossDecision === 'bat' ? match.tossWinner : 
          (match.tossWinner === match.team1 ? match.team2 : match.team1),
    overs: [],
    totalRuns: 0,
    wickets: 0,
    currentBatsmen: ['Player 1', 'Player 2'],
    currentBowler: 'Bowler 1'
  });
  const [innings2, setInnings2] = useState<Innings>({
    team: match.tossDecision === 'bat' ? 
          (match.tossWinner === match.team1 ? match.team2 : match.team1) : 
          match.tossWinner,
    overs: [],
    totalRuns: 0,
    wickets: 0,
    currentBatsmen: ['Player 1', 'Player 2'],
    currentBowler: 'Bowler 1'
  });
  const [currentOver, setCurrentOver] = useState<Over>({
    balls: [],
    bowler: 'Bowler 1',
    runs: 0,
    wickets: 0
  });
  const [isLive, setIsLive] = useState(false);

  const currentInningsData = currentInnings === 1 ? innings1 : innings2;
  const validBallsInOver = currentOver.balls.filter(ball => !ball.extras || (ball.extras !== 'wide' && ball.extras !== 'no-ball')).length;
  const ballsInOver = validBallsInOver;
  const oversCompleted = currentInningsData.overs.length;
  const ballsRemaining = (match.overs * 6) - (oversCompleted * 6 + ballsInOver);

  // Function to get match result
  const getMatchResult = () => {
    if (currentInnings === 1 || isLive) return null;
    
    const target = innings1.totalRuns + 1;
    const chasing = innings2.totalRuns;
    
    if (chasing >= target) {
      const wicketsLeft = 10 - innings2.wickets;
      return `${innings2.team} won by ${wicketsLeft} wicket${wicketsLeft !== 1 ? 's' : ''}`;
    } else if (ballsRemaining <= 0 || innings2.wickets >= 10) {
      const runsMargin = innings1.totalRuns - innings2.totalRuns;
      return `${innings1.team} won by ${runsMargin} run${runsMargin !== 1 ? 's' : ''}`;
    }
    
    return null;
  };

  const addRuns = (runs: number, isWicket = false, isExtra = false, extraType?: 'wide' | 'no-ball') => {
    if (!isLive) return;
    
    const newBall: Ball = { runs, wicket: isWicket };
    if (extraType) {
      newBall.extras = extraType;
    }

    const updatedOver = {
      ...currentOver,
      balls: isExtra ? [...currentOver.balls, newBall] : [...currentOver.balls, newBall],
      runs: currentOver.runs + runs,
      wickets: currentOver.wickets + (isWicket ? 1 : 0)
    };

    // For wide and no-ball, don't count as a valid ball
    const validBallsCount = updatedOver.balls.filter(ball => !ball.extras || (ball.extras !== 'wide' && ball.extras !== 'no-ball')).length;
    
    if (validBallsCount === 6) {
      // Over completed
      if (currentInnings === 1) {
        setInnings1(prev => ({
          ...prev,
          overs: [...prev.overs, updatedOver],
          totalRuns: prev.totalRuns + updatedOver.runs,
          wickets: prev.wickets + updatedOver.wickets
        }));
      } else {
        setInnings2(prev => ({
          ...prev,
          overs: [...prev.overs, updatedOver],
          totalRuns: prev.totalRuns + updatedOver.runs,
          wickets: prev.wickets + updatedOver.wickets
        }));
      }
      
      // Check if innings should end
      if (oversCompleted + 1 >= match.overs || currentInningsData.wickets + updatedOver.wickets >= 10) {
        if (currentInnings === 1) {
          setCurrentInnings(2);
          setIsLive(false);
        } else {
          setIsLive(false);
        }
      }
      
      setCurrentOver({
        balls: [],
        bowler: `Bowler ${Math.floor(Math.random() * 5) + 1}`,
        runs: 0,
        wickets: 0
      });
    } else {
      setCurrentOver(updatedOver);
      if (currentInnings === 1) {
        setInnings1(prev => ({
          ...prev,
          totalRuns: prev.totalRuns + runs,
          wickets: prev.wickets + (isWicket ? 1 : 0)
        }));
      } else {
        setInnings2(prev => ({
          ...prev,
          totalRuns: prev.totalRuns + runs,
          wickets: prev.wickets + (isWicket ? 1 : 0)
        }));
      }
    }
  };

  const toggleLive = () => {
    setIsLive(!isLive);
  };

  const getRunRate = () => {
    const totalBalls = oversCompleted * 6 + ballsInOver;
    return totalBalls > 0 ? ((currentInningsData.totalRuns / totalBalls) * 6).toFixed(2) : '0.00';
  };

  const getRequiredRunRate = () => {
    if (currentInnings === 1) return '-';
    const target = innings1.totalRuns + 1;
    const required = target - currentInningsData.totalRuns;
    return ballsRemaining > 0 ? ((required / ballsRemaining) * 6).toFixed(2) : '-';
  };

  const formatOvers = (overs: number, balls: number) => {
    return `${overs}.${balls}`;
  };

  return (
    <div className="min-h-screen bg-background p-4 space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={onBackToMatch}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Match
        </Button>
        <div className="flex items-center space-x-2">
          <Button
            variant={isLive ? "destructive" : "success"}
            onClick={toggleLive}
            size="sm"
          >
            {isLive ? <Pause className="w-4 h-4 mr-2" /> : <Play className="w-4 h-4 mr-2" />}
            {isLive ? 'Pause' : 'Start'}
          </Button>
          <Badge variant={isLive ? "default" : "secondary"}>
            {isLive ? 'LIVE' : 'PAUSED'}
          </Badge>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-center">
            {match.team1} vs {match.team2}
          </CardTitle>
          <div className="text-center text-sm text-muted-foreground">
            {match.overs} Overs Match • {match.venue}
          </div>
          {getMatchResult() && (
            <div className="text-center">
              <Badge variant="default" className="text-lg py-2 px-4 bg-green-600 text-white">
                {getMatchResult()}
              </Badge>
            </div>
          )}
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>{currentInningsData.team} Batting</span>
              <Badge>{currentInnings === 1 ? '1st Innings' : '2nd Innings'}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold">
                {currentInningsData.totalRuns}/{currentInningsData.wickets}
              </div>
              <div className="text-sm text-muted-foreground">
                {formatOvers(oversCompleted, ballsInOver)} overs
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Run Rate:</span>
                <span className="ml-2 font-medium">{getRunRate()}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Required RR:</span>
                <span className="ml-2 font-medium">{getRequiredRunRate()}</span>
              </div>
            </div>

            <Progress 
              value={(oversCompleted * 6 + ballsInOver) / (match.overs * 6) * 100} 
              className="h-2"
            />

              <div className="space-y-2">
                <div className="text-sm font-medium">Current Over:</div>
                <div className="flex space-x-1">
                  {currentOver.balls.map((ball, index) => (
                    <Badge 
                      key={index} 
                      variant={ball.wicket ? "destructive" : ball.extras ? "outline" : "secondary"}
                    >
                      {ball.wicket ? 'W' : ball.extras ? `${ball.extras === 'wide' ? 'Wd' : 'Nb'}+${ball.runs}` : ball.runs}
                    </Badge>
                  ))}
                  {Array.from({ length: 6 - ballsInOver }).map((_, index) => (
                    <div key={index} className="w-6 h-6 border border-dashed rounded border-muted-foreground/30" />
                  ))}
                </div>
              </div>
          </CardContent>
        </Card>

        {isLive && (
          <Card>
            <CardHeader>
              <CardTitle>Scoring Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-4 gap-2">
                <Button onClick={() => addRuns(0)} variant="outline">0</Button>
                <Button onClick={() => addRuns(1)} variant="outline">1</Button>
                <Button onClick={() => addRuns(2)} variant="outline">2</Button>
                <Button onClick={() => addRuns(3)} variant="outline">3</Button>
                <Button onClick={() => addRuns(4)} variant="accent">4</Button>
                <Button onClick={() => addRuns(5)} variant="outline">5</Button>
                <Button onClick={() => addRuns(6)} variant="success">6</Button>
                <Button onClick={() => addRuns(0, true)} variant="destructive">
                  OUT
                </Button>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button onClick={() => addRuns(1, false, true, 'wide')} variant="outline" size="sm">
                  Wide + 1
                </Button>
                <Button onClick={() => addRuns(1, false, true, 'no-ball')} variant="outline" size="sm">
                  No Ball + 1
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Tabs defaultValue="scorecard" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="scorecard">Scorecard</TabsTrigger>
          <TabsTrigger value="overs">Overs</TabsTrigger>
          <TabsTrigger value="stats">Stats</TabsTrigger>
        </TabsList>
        
        <TabsContent value="scorecard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{innings1.team} - 1st Innings</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">
                  {innings1.totalRuns}/{innings1.wickets} ({formatOvers(innings1.overs.length, currentInnings === 1 ? ballsInOver : 0)} overs)
                </div>
            </CardContent>
          </Card>
          
          {currentInnings === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>{innings2.team} - 2nd Innings</CardTitle>
              </CardHeader>
              <CardContent>
                  <div className="text-2xl font-bold">
                    {innings2.totalRuns}/{innings2.wickets} ({formatOvers(innings2.overs.length, ballsInOver)} overs)
                  </div>
                <div className="text-sm text-muted-foreground mt-2">
                  Need {innings1.totalRuns + 1 - innings2.totalRuns} runs from {ballsRemaining} balls
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
        
        <TabsContent value="overs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Over by Over</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {currentInningsData.overs.map((over, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <span className="font-medium">Over {index + 1}</span>
                    <div className="flex space-x-1">
                      {over.balls.map((ball, ballIndex) => (
                        <Badge key={ballIndex} variant={ball.wicket ? "destructive" : "secondary"} className="text-xs">
                          {ball.wicket ? 'W' : ball.runs}
                        </Badge>
                      ))}
                    </div>
                    <span className="font-medium">{over.runs} runs</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>{innings1.team} Stats</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Total Runs:</span>
                    <span className="font-medium">{innings1.totalRuns}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Wickets:</span>
                    <span className="font-medium">{innings1.wickets}</span>
                  </div>
                    <div className="flex justify-between">
                      <span>Overs:</span>
                      <span className="font-medium">{formatOvers(innings1.overs.length, currentInnings === 1 ? ballsInOver : 0)}</span>
                    </div>
                </div>
              </CardContent>
            </Card>
            
            {currentInnings === 2 && (
              <Card>
                <CardHeader>
                  <CardTitle>{innings2.team} Stats</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Runs:</span>
                      <span className="font-medium">{innings2.totalRuns}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Wickets:</span>
                      <span className="font-medium">{innings2.wickets}</span>
                    </div>
                      <div className="flex justify-between">
                        <span>Overs:</span>
                        <span className="font-medium">{formatOvers(innings2.overs.length, ballsInOver)}</span>
                      </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};