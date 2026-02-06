import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { updateAdminPassword } from "@/lib/supabase";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User, Key, LogOut, CheckCircle, AlertCircle } from "lucide-react";

const Accounts = () => {
  const { user, logout } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (newPassword !== confirmPassword) {
      setMessage({ type: "error", text: "Nieuwe wachtwoorden komen niet overeen." });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: "error", text: "Wachtwoord moet minimaal 6 karakters bevatten." });
      return;
    }

    setIsUpdating(true);
    setMessage(null);

    try {
      await updateAdminPassword(user.id, currentPassword, newPassword);
      setMessage({ type: "success", text: "Wachtwoord succesvol bijgewerkt." });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setMessage({ type: "error", text: "Fout bij het bijwerken van wachtwoord. Controleer huidige wachtwoord." });
    } finally {
      setIsUpdating(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4 max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-4xl font-display font-bold mb-4">
              Account <span className="text-primary">Beheer</span>
            </h1>
            <p className="text-muted-foreground">
              Beheer je account instellingen en beveiliging.
            </p>
          </div>

          <div className="space-y-6">
            {/* Account Details */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Account Gegevens
                </CardTitle>
                <CardDescription>
                  Jouw account informatie
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Gebruikersnaam</Label>
                    <p className="text-sm text-muted-foreground">{user.username}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Rol</Label>
                    <p className="text-sm text-muted-foreground capitalize">{user.role}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">E-mail</Label>
                    <p className="text-sm text-muted-foreground">{user.email || "Niet ingesteld"}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Laatste Login</Label>
                    <p className="text-sm text-muted-foreground">
                      {user.last_login ? new Date(user.last_login).toLocaleString('nl-NL') : "Nooit"}
                    </p>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Account Aangemaakt</Label>
                  <p className="text-sm text-muted-foreground">
                    {new Date(user.created_at).toLocaleString('nl-NL')}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Change Password */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Wachtwoord Wijzigen
                </CardTitle>
                <CardDescription>
                  Update je wachtwoord voor betere beveiliging
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div>
                    <Label htmlFor="currentPassword">Huidig Wachtwoord</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="newPassword">Nieuw Wachtwoord</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Bevestig Nieuw Wachtwoord</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </div>
                  {message && (
                    <Alert variant={message.type === "error" ? "destructive" : "default"}>
                      {message.type === "error" ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : (
                        <CheckCircle className="h-4 w-4" />
                      )}
                      <AlertDescription>{message.text}</AlertDescription>
                    </Alert>
                  )}
                  <Button type="submit" disabled={isUpdating} className="w-full">
                    {isUpdating ? "Bijwerken..." : "Wachtwoord Bijwerken"}
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Logout */}
            <Card>
              <CardContent className="pt-6">
                <Button
                  onClick={logout}
                  variant="outline"
                  className="w-full border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Uitloggen
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Accounts;
