import { useState, useEffect } from "react";
import { User, Edit, Save, Camera, Trophy, Calendar, Users, Target, LogIn, LogOut } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { AuthDialog } from "@/components/AuthDialog";

interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  bio: string;
  role: string;
  avatar?: string;
  joinDate: string;
  stats: {
    teamsCreated: number;
    matchesPlayed: number;
    tournamentsWon: number;
    totalRuns: number;
  };
}

const Profile = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showAuthDialog, setShowAuthDialog] = useState(false);
  const [profile, setProfile] = useState<UserProfile>({
    id: '1',
    name: 'Cricket Enthusiast',
    email: 'user@cricket.com',
    phone: '+1 234 567 8900',
    bio: 'Passionate cricket player and league organizer',
    role: 'League Manager',
    joinDate: '2024-01-01',
    stats: {
      teamsCreated: 5,
      matchesPlayed: 23,
      tournamentsWon: 2,
      totalRuns: 1250,
    }
  });
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState(profile);
  const { toast } = useToast();

  useEffect(() => {
    // Check if user is authenticated
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
      const user = JSON.parse(savedUser);
      setCurrentUser(user);
      setIsAuthenticated(true);
    }

    const savedProfile = localStorage.getItem('userProfile');
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      setProfile(parsed);
      setEditedProfile(parsed);
    }
  }, []);

  const handleSave = () => {
    setProfile(editedProfile);
    localStorage.setItem('userProfile', JSON.stringify(editedProfile));
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your profile has been updated successfully!",
    });
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setEditedProfile(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAuthSuccess = (user: any) => {
    setCurrentUser(user);
    setIsAuthenticated(true);
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    // Update profile with authenticated user data
    setProfile(prev => ({
      ...prev,
      name: user.name,
      email: user.email || prev.email,
      phone: user.phone || prev.phone,
    }));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('currentUser');
    toast({
      title: "Logged Out",
      description: "You have been logged out successfully!",
    });
  };

  // Show authentication screen if not logged in
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center space-y-6">
            <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto">
              <User className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2">Welcome to Cricket Manager</h2>
              <p className="text-muted-foreground">Sign in to access your profile and manage your cricket teams</p>
            </div>
            <Button onClick={() => setShowAuthDialog(true)} className="w-full bg-gradient-primary">
              <LogIn className="w-4 h-4 mr-2" />
              Sign In / Sign Up
            </Button>
          </CardContent>
        </Card>
        
        <AuthDialog 
          open={showAuthDialog}
          onOpenChange={setShowAuthDialog}
          onAuthSuccess={handleAuthSuccess}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Profile</h1>
            <p className="text-muted-foreground">Manage your cricket profile and settings</p>
          </div>
          <div className="flex space-x-2">
            {!isEditing ? (
              <>
                <Button onClick={() => setIsEditing(true)} className="bg-gradient-primary hover:bg-league-primary-dark">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Profile
                </Button>
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
                <Button onClick={handleSave} className="bg-gradient-primary hover:bg-league-primary-dark">
                  <Save className="w-4 h-4 mr-2" />
                  Save Changes
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card className="shadow-card">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  {/* Avatar */}
                  <div className="relative">
                    <Avatar className="w-24 h-24">
                      <AvatarImage src={profile.avatar} />
                      <AvatarFallback className="text-2xl bg-gradient-primary text-white">
                        {profile.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    {isEditing && (
                      <Button 
                        size="sm" 
                        className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0 bg-league-primary hover:bg-league-primary-dark"
                      >
                        <Camera className="w-4 h-4" />
                      </Button>
                    )}
                  </div>

                  {/* Name and Role */}
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-foreground">{profile.name}</h2>
                    <Badge className="bg-league-primary text-white">{profile.role}</Badge>
                  </div>

                  {/* Bio */}
                  <p className="text-sm text-muted-foreground">{profile.bio}</p>

                  {/* Join Date */}
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Calendar className="w-4 h-4" />
                    <span>Joined {new Date(profile.joinDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card className="shadow-card mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Trophy className="w-5 h-5 text-league-accent" />
                  <span>Cricket Stats</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-league-primary">{profile.stats.teamsCreated}</p>
                    <p className="text-xs text-muted-foreground">Teams Created</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-league-accent">{profile.stats.matchesPlayed}</p>
                    <p className="text-xs text-muted-foreground">Matches Played</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-league-success">{profile.stats.tournamentsWon}</p>
                    <p className="text-xs text-muted-foreground">Tournaments Won</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-league-warning">{profile.stats.totalRuns}</p>
                    <p className="text-xs text-muted-foreground">Total Runs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Profile Details */}
          <div className="lg:col-span-2">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Name */}
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  {isEditing ? (
                    <Input
                      id="name"
                      value={editedProfile.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="bg-league-surface"
                    />
                  ) : (
                    <p className="text-foreground">{profile.name}</p>
                  )}
                </div>

                <Separator />

                {/* Email */}
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  {isEditing ? (
                    <Input
                      id="email"
                      type="email"
                      value={editedProfile.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className="bg-league-surface"
                    />
                  ) : (
                    <p className="text-foreground">{profile.email}</p>
                  )}
                </div>

                <Separator />

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phone"
                      value={editedProfile.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      className="bg-league-surface"
                    />
                  ) : (
                    <p className="text-foreground">{profile.phone}</p>
                  )}
                </div>

                <Separator />

                {/* Role */}
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  {isEditing ? (
                    <Input
                      id="role"
                      value={editedProfile.role}
                      onChange={(e) => handleInputChange('role', e.target.value)}
                      className="bg-league-surface"
                    />
                  ) : (
                    <p className="text-foreground">{profile.role}</p>
                  )}
                </div>

                <Separator />

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  {isEditing ? (
                    <Textarea
                      id="bio"
                      value={editedProfile.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="bg-league-surface resize-none"
                      rows={3}
                    />
                  ) : (
                    <p className="text-foreground">{profile.bio}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Achievements Card */}
            <Card className="shadow-card mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Target className="w-5 h-5 text-league-accent" />
                  <span>Recent Achievements</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-league-surface rounded-lg">
                    <div className="w-10 h-10 bg-gradient-primary rounded-full flex items-center justify-center">
                      <Trophy className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Tournament Champion</p>
                      <p className="text-sm text-muted-foreground">Won the Summer Cricket League 2024</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-league-surface rounded-lg">
                    <div className="w-10 h-10 bg-gradient-accent rounded-full flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Team Builder</p>
                      <p className="text-sm text-muted-foreground">Created 5+ successful cricket teams</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3 p-3 bg-league-surface rounded-lg">
                    <div className="w-10 h-10 bg-league-success rounded-full flex items-center justify-center">
                      <Target className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-foreground">Century Maker</p>
                      <p className="text-sm text-muted-foreground">Scored 100+ runs in a single match</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;