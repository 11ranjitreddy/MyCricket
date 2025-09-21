import { useEffect, useState } from "react";
import { Users, Crown, Calendar, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface Team {
  id: string;
  name: string;
  captain: string;
  players: string[];
  createdAt: string;
}

export const UserCreatedTeams = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    const savedTeams = localStorage.getItem('cricket-teams');
    if (savedTeams) {
      setTeams(JSON.parse(savedTeams));
    }
  }, []);

  const deleteTeam = (teamId: string, teamName: string) => {
    const existingTeams = JSON.parse(localStorage.getItem('cricket-teams') || '[]');
    const updatedTeams = existingTeams.filter((team: Team) => team.id !== teamId);
    localStorage.setItem('cricket-teams', JSON.stringify(updatedTeams));
    setTeams(updatedTeams);
    
    toast({
      title: "Team Deleted",
      description: `${teamName} has been deleted successfully.`,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <Card className="shadow-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center space-x-2">
          <Users className="w-5 h-5 text-league-primary" />
          <span>Your Created Teams</span>
        </CardTitle>
        <Button variant="ghost" size="sm">View All</Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {teams.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>No teams created yet</p>
            <p className="text-sm">Create your first team to get started!</p>
          </div>
        ) : (
          teams.slice(0, 3).map((team) => (
            <div key={team.id} className="flex items-center justify-between p-4 bg-league-surface rounded-lg hover:bg-league-surface-hover transition-colors">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-foreground">{team.name}</h3>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary">{team.players.length} players</Badge>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Team</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{team.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction 
                            onClick={() => deleteTeam(team.id, team.name)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Crown className="w-3 h-3" />
                    <span>Captain: {team.captain}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Calendar className="w-3 h-3" />
                    <span>Created: {formatDate(team.createdAt)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};