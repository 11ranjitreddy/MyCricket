import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Mail, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAuthSuccess: (user: { id: string; email?: string; phone?: string; name: string }) => void;
  actionMessage?: string;
}

export const AuthDialog = ({ open, onOpenChange, onAuthSuccess, actionMessage }: AuthDialogProps) => {
  const [step, setStep] = useState<'input' | 'otp'>('input');
  const [authType, setAuthType] = useState<'email' | 'mobile'>('email');
  const [authValue, setAuthValue] = useState('');
  const [otp, setOtp] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const { toast } = useToast();

  const handleSendOTP = () => {
    if (!authValue.trim()) {
      toast({
        title: "Error",
        description: `Please enter your ${authType}`,
        variant: "destructive"
      });
      return;
    }

    // Here you would call your backend API to send OTP
    console.log(`Sending OTP to ${authType}: ${authValue}`);
    
    toast({
      title: "OTP Sent",
      description: `OTP has been sent to your ${authType}`,
    });
    
    setStep('otp');
  };

  const handleVerifyOTP = () => {
    if (!otp.trim() || otp.length !== 6) {
      toast({
        title: "Error",
        description: "Please enter a valid 6-digit OTP",
        variant: "destructive"
      });
      return;
    }

    if (isSignUp && !name.trim()) {
      toast({
        title: "Error",
        description: "Please enter your name",
        variant: "destructive"
      });
      return;
    }

    // Here you would call your backend API to verify OTP
    console.log(`Verifying OTP: ${otp} for ${authType}: ${authValue}`);
    
    // Simulate successful authentication
    const user = {
      id: Date.now().toString(),
      [authType]: authValue,
      name: name || 'User'
    };

    onAuthSuccess(user);
    resetForm();
    onOpenChange(false);
    
    toast({
      title: "Success",
      description: isSignUp ? "Account created successfully!" : "Signed in successfully!",
    });
  };

  const resetForm = () => {
    setStep('input');
    setAuthValue('');
    setOtp('');
    setName('');
    setIsSignUp(false);
  };

  const handleBack = () => {
    if (step === 'otp') {
      setStep('input');
      setOtp('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      onOpenChange(newOpen);
      if (!newOpen) resetForm();
    }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center space-x-2">
            {step === 'otp' && (
              <Button variant="ghost" size="sm" onClick={handleBack}>
                <ArrowLeft className="w-4 h-4" />
              </Button>
            )}
            <DialogTitle>
              {step === 'input' ? (isSignUp ? 'Sign Up' : (actionMessage || 'Sign In')) : 'Verify OTP'}
            </DialogTitle>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {step === 'input' ? (
            <>
              {/* Auth Type Tabs */}
              <Tabs value={authType} onValueChange={(value) => setAuthType(value as 'email' | 'mobile')}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="email" className="flex items-center space-x-2">
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </TabsTrigger>
                  <TabsTrigger value="mobile" className="flex items-center space-x-2">
                    <Phone className="w-4 h-4" />
                    <span>Mobile</span>
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="email" className="space-y-4">
                  <div>
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={authValue}
                      onChange={(e) => setAuthValue(e.target.value)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="mobile" className="space-y-4">
                  <div>
                    <Label htmlFor="mobile">Mobile Number</Label>
                    <Input
                      id="mobile"
                      type="tel"
                      placeholder="Enter your mobile number"
                      value={authValue}
                      onChange={(e) => setAuthValue(e.target.value)}
                    />
                  </div>
                </TabsContent>
              </Tabs>

              {/* Sign Up Name Field */}
              {isSignUp && (
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              {/* Action Button */}
              <Button onClick={handleSendOTP} className="w-full bg-gradient-primary">
                Continue
              </Button>

              {/* Toggle Sign In/Sign Up */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-sm text-league-primary hover:underline"
                >
                  {isSignUp 
                    ? "Already have an account? Sign In" 
                    : "New to Cricket Manager? Sign Up"
                  }
                </button>
              </div>
            </>
          ) : (
            <>
              {/* OTP Input */}
              <div className="text-center space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Enter the 6-digit OTP sent to
                  </p>
                  <p className="font-medium">{authValue}</p>
                </div>

                <div>
                  <Label htmlFor="otp">OTP</Label>
                  <Input
                    id="otp"
                    placeholder="000000"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    className="text-center text-lg tracking-widest"
                  />
                </div>

                <Button onClick={handleVerifyOTP} className="w-full bg-gradient-primary">
                  Verify OTP
                </Button>

                <button
                  type="button"
                  onClick={handleSendOTP}
                  className="text-sm text-league-primary hover:underline"
                >
                  Resend OTP
                </button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};