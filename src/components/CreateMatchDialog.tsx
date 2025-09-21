import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Users } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { CreateTeamDialog } from "./CreateTeamDialog";

interface Team {
  id: string;
  name: string;
  captain: string;
  players: any[];
  createdAt: Date;
}

interface Match {
  id: string;
  team1: Team;
  team2: Team;
  overs: number;
  tossWinner: string;
  tossDecision: 'bat' | 'bowl';
  status: 'upcoming' | 'live' | 'completed';
  venue: string;
  createdAt: Date;
}

interface CreateMatchDialogProps {
  onMatchCreated: (match: Match) => void;
  trigger?: React.ReactNode;
}

export const CreateMatchDialog = ({ onMatchCreated, trigger }: CreateMatchDialogProps) => {
  const [open, setOpen] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [team1Id, setTeam1Id] = useState("");
  const [team2Id, setTeam2Id] = useState("");
  const [overs, setOvers] = useState(20);
  const [venue, setVenue] = useState("");
  const [tossWinnerId, setTossWinnerId] = useState("");
  const [tossDecision, setTossDecision] = useState<'bat' | 'bowl'>('bat');
  const [showToss, setShowToss] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = () => {
    const savedTeams = JSON.parse(localStorage.getItem('cricket-teams') || '[]');
    setTeams(savedTeams);
  };

  const handleTeamCreated = (team: Team) => {
    loadTeams();
  };

  const proceedToToss = () => {
    if (!team1Id || !team2Id || team1Id === team2Id || !venue.trim()) {
      toast({
        title: "Validation Error",
        description: "Please select different teams and enter venue",
        variant: "destructive"
      });
      return;
    }
    setShowToss(true);
  };

  const createMatch = () => {
    if (!tossWinnerId || !tossDecision) {
      toast({
        title: "Validation Error",
        description: "Please complete toss details",
        variant: "destructive"
      });
      return;
    }

    const team1 = teams.find(t => t.id === team1Id)!;
    const team2 = teams.find(t => t.id === team2Id)!;
    const tossWinner = teams.find(t => t.id === tossWinnerId)!;

    const match: Match = {
      id: Date.now().toString(),
      team1,
      team2,
      overs,
      tossWinner: tossWinner.name,
      tossDecision,
      status: 'upcoming',
      venue: venue.trim(),
      createdAt: new Date()
    };

    // Save to localStorage
    const existingMatches = JSON.parse(localStorage.getItem('cricket-matches') || '[]');
    existingMatches.push(match);
    localStorage.setItem('cricket-matches', JSON.stringify(existingMatches));

    onMatchCreated(match);
    
    // Reset form
    setTeam1Id("");
    setTeam2Id("");
    setVenue("");
    setTossWinnerId("");
    setTossDecision('bat');
    setShowToss(false);
    setOpen(false);
    
    toast({
      title: "Match Created",
      description: `Match between ${team1.name} and ${team2.name} has been scheduled!`
    });
  };

  if (teams.length < 2) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {trigger || (
            <Button variant="league" className="h-auto p-4 flex-col items-start space-y-2">
              <div className="flex items-center space-x-2 w-full">
                <Plus className="w-5 h-5" />
                <span className="font-medium">Create Match</span>
              </div>
              <span className="text-xs opacity-80 text-left">Schedule a new match</span>
            </Button>
          )}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Teams First</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p>You need at least 2 teams to create a match. Please create teams first.</p>
            <div className="flex justify-center">
              <CreateTeamDialog onTeamCreated={handleTeamCreated} />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="league" className="h-auto p-4 flex-col items-start space-y-2">
            <div className="flex items-center space-x-2 w-full">
              <Plus className="w-5 h-5" />
              <span className="font-medium">Create Match</span>
            </div>
            <span className="text-xs opacity-80 text-left">Schedule a new match</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{showToss ? "Toss Details" : "Create New Match"}</DialogTitle>
        </DialogHeader>
        
        {!showToss ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Team 1</Label>
              <Select value={team1Id} onValueChange={setTeam1Id}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Team 1" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Team 2</Label>
              <Select value={team2Id} onValueChange={setTeam2Id}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Team 2" />
                </SelectTrigger>
                <SelectContent>
                  {teams.filter(t => t.id !== team1Id).map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Overs</Label>
              <Select value={overs.toString()} onValueChange={(value) => setOvers(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 Overs</SelectItem>
                  <SelectItem value="10">10 Overs</SelectItem>
                  <SelectItem value="20">20 Overs</SelectItem>
                  <SelectItem value="50">50 Overs</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Venue</Label>
              <Input
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Enter venue"
              />
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={proceedToToss}>
                Proceed to Toss
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Toss Winner</Label>
              <Select value={tossWinnerId} onValueChange={setTossWinnerId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select toss winner" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={team1Id}>
                    {teams.find(t => t.id === team1Id)?.name}
                  </SelectItem>
                  <SelectItem value={team2Id}>
                    {teams.find(t => t.id === team2Id)?.name}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Toss Decision</Label>
              <Select value={tossDecision} onValueChange={(value: 'bat' | 'bowl') => setTossDecision(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bat">Choose to Bat</SelectItem>
                  <SelectItem value="bowl">Choose to Bowl</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowToss(false)}>
                Back
              </Button>
              <Button onClick={createMatch}>
                Start Match
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};