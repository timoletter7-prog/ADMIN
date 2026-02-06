import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase, Purchase, User } from "@/lib/supabase";
import { User as UserIcon, ShoppingBag, Clock, Search, Crown, Package, Zap } from "lucide-react";

// Fetch user data by username
const fetchUserByUsername = async (username: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('minecraft_username', username)
    .single();

  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }
  return data;
};

// Fetch user purchases
const fetchUserPurchases = async (userId: string): Promise<Purchase[]> => {
  const { data, error } = await supabase
    .from('user_purchases')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching purchases:', error);
    return [];
  }
  return data || [];
};

interface UserProfile {
  user: User;
  purchases: Purchase[];
}

const ProfilePage = () => {
  const [username, setUsername] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsSearching(true);
    try {
      const userData = await fetchUserByUsername(username.trim());
      if (userData) {
        const purchases = await fetchUserPurchases(userData.id);
        setUserProfile({ user: userData, purchases });
      } else {
        setUserProfile(null);
      }
    } catch (error) {
      console.error('Error searching user:', error);
      setUserProfile(null);
    } finally {
      setIsSearching(false);
    }
  };

  const getItemIcon = (item: string) => {
    if (item.toLowerCase().includes('rank')) return Crown;
    if (item.toLowerCase().includes('permission')) return Zap;
    return Package;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-20">
        <div className="container px-4 max-w-4xl">
          {/* Header */}
          <div className="text-center mb-12">
            <span className="inline-flex items-center gap-2 px-4 py-1 mb-4 text-sm font-medium text-accent border border-accent/30 rounded-full bg-accent/10">
              <UserIcon className="w-4 h-4" />
              Speler Profiel
            </span>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-4">
              Bekijk Je <span className="text-accent text-glow-cyan">Profiel</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Voer je Minecraft username in om je profiel, aankopen en items te bekijken.
            </p>
          </div>

          {/* Search */}
          <form onSubmit={handleSearch} className="max-w-md mx-auto mb-12">
            <div className="flex gap-3">
              <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  placeholder="Minecraft username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 bg-card border-border h-12"
                />
              </div>
              <Button type="submit" variant="hero" disabled={isSearching}>
                {isSearching ? "Zoeken..." : "Zoeken"}
              </Button>
            </div>
          </form>

          {/* Profile Content */}
          {userProfile && (
            <div className="space-y-8 animate-fade-in-up">
              {/* User Info Card */}
              <div className="gaming-card">
                <div className="flex flex-col md:flex-row items-center gap-6">
                  {/* Minecraft Skin Avatar */}
                  <img
                    src={`https://mc-heads.net/avatar/${encodeURIComponent(userProfile.user.minecraft_username)}/128`}
                    alt={`${userProfile.user.minecraft_username} avatar`}
                    className="w-24 h-24 rounded-2xl border-2 border-border"
                  />

                  <div className="text-center md:text-left flex-grow">
                    <h2 className="text-2xl font-display font-bold mb-1">{userProfile.user.minecraft_username}</h2>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm text-muted-foreground">
                      <span className="px-3 py-1 rounded-full bg-primary/20 text-primary font-medium">
                        Player
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Lid sinds {new Date(userProfile.user.created_at).toLocaleDateString('nl-NL', { month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="text-3xl font-display font-bold text-primary">{userProfile.purchases.length}</div>
                    <div className="text-sm text-muted-foreground">Aankopen</div>
                  </div>
                </div>
              </div>

              {/* Owned Items */}
              <div className="gaming-card">
                <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                  <Package className="w-5 h-5 text-primary" />
                  Gekochte Items
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {userProfile.purchases.map((purchase, index) => {
                    const Icon = getItemIcon(purchase.item_name);
                    return (
                      <div
                        key={purchase.id}
                        className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 border border-border"
                      >
                        <Icon className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-sm truncate">{purchase.item_name}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Purchase History */}
              <div className="gaming-card">
                <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-accent" />
                  Aankoop Geschiedenis
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Item</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Prijs</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Datum</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-muted-foreground">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {userProfile.purchases.map((purchase) => (
                        <tr key={purchase.id} className="border-b border-border/50">
                          <td className="py-3 px-4 font-medium">{purchase.item_name}</td>
                          <td className="py-3 px-4 text-primary font-semibold">€{purchase.price.toFixed(2)}</td>
                          <td className="py-3 px-4 text-muted-foreground">
                            {new Date(purchase.created_at).toLocaleDateString('nl-NL')}
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-1 text-xs rounded-full bg-primary/20 text-primary">
                              {purchase.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Empty State */}
          {!userProfile && !isSearching && (
            <div className="text-center py-12">
              <UserIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                Voer je Minecraft username in om je profiel te bekijken
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProfilePage;
